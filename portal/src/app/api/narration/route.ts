import { createHash } from 'node:crypto';
import { Mp3Encoder } from '@breezystack/lamejs';
import { spokenText } from '@/lib/narration';

export const maxDuration = 120;

function compress(wav: Buffer) {
    if (wav.toString('ascii', 0, 4) !== 'RIFF' || wav.toString('ascii', 8, 12) !== 'WAVE') throw Error('WAV');
    let rate = 0;
    for (let i = 12; i + 8 <= wav.length;) {
        const name = wav.toString('ascii', i, i + 4);
        const size = wav.readUInt32LE(i + 4);
        i += 8;
        if (name === 'fmt ' && wav.readUInt16LE(i) === 1 && wav.readUInt16LE(i + 2) === 1 && wav.readUInt16LE(i + 14) === 16) {
            rate = wav.readUInt32LE(i + 4);
        }
        if (name === 'data' && rate === 24000 && size && i + size <= wav.length) {
            const samples = new Int16Array(wav.buffer, wav.byteOffset + i, Math.floor(size / 2));
            const encoder = new Mp3Encoder(1, rate, 48);
            const frames = [];
            for (let pos = 0; pos < samples.length; pos += 1152) {
                frames.push(encoder.encodeBuffer(samples.subarray(pos, pos + 1152)));
            }
            return Buffer.concat([...frames, encoder.flush()].map(frame => Buffer.from(frame)));
        }
        i += size + (size % 2);
    }
    throw Error('Formato de áudio inválido');
}

const fail = (status: number) => new Response(null, {status});
const audio = (bytes: Buffer) => new Response(new Uint8Array(bytes), {
    headers: {'Content-Type': 'audio/mpeg', 'Cache-Control': 'private, no-store'}
});

export async function POST(request: Request) {
    // Opt-in only. No network or database access when disabled.
    const apiKey = process.env.GEMINI_API_KEY;
    if (process.env.ENABLE_CLOUD_NARRATION !== 'true' || !apiKey) return fail(503);
    const {id, voice} = await request.json().catch(() => null) ?? {};
    if (typeof id !== 'string' || !/^[\w-]{1,150}$/.test(id) || !['Charon','Kore'].includes(voice)) return fail(400);
    const {db} = await import('@/lib/firebase-admin');
    const article = (await db.collection('news').doc(id).get()).data();
    if (!article || article.is_premium || article.published === false || article.status === 'draft') return fail(404);
    const title = spokenText(String(article.title || ''));
    const body = String(article.content || article.summary || '').replace(/<[^>]+>/g, ' ')
        .split(/\r?\n/).map(spokenText).filter(Boolean);
    if (body[0]?.toLowerCase() === title.toLowerCase()) body.shift();
    const text = [title, ...body].join('\n\n');
    if (!title || !body.length || text.length > 4500) return fail(422);
    const key = createHash('sha256').update(JSON.stringify([id, voice, text])).digest('hex');
    const cache = db.collection('narration_cache').doc(key);
    const day = new Intl.DateTimeFormat('sv-SE', {timeZone:'America/Sao_Paulo'}).format(new Date());
    const quota = db.collection('narration_usage').doc(day);
    const result = await db.runTransaction(async tx => {
        const entry = (await tx.get(cache)).data();
        if (entry?.chunks) return {chunks:Number(entry.chunks)};
        if (entry?.until > Date.now()) return {status:409};
        const count = (await tx.get(quota)).data()?.count || 0;
        if (count >= 10) return {status:429};
        tx.set(quota, {count: count + 1});
        tx.set(cache, {until:Date.now() + 150000});
        return {};
    });
    if (result.status) return fail(result.status);
    const chunk = (i: number) => cache.collection('parts').doc(String(i));
    if (result.chunks) {
        const docs = await db.getAll(...Array.from({length:result.chunks}, (_, i) => chunk(i)));
        return audio(Buffer.concat(docs.map(doc => doc.get('bytes'))));
    }
    try {
        const response = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
            method:'POST', signal:AbortSignal.timeout(90000),
            headers:{'Content-Type':'application/json','x-goog-api-key':apiKey},
            body:JSON.stringify({
                model:'gemini-3.8-flash-lite-tts',
                input:[{type:'user_input', content:[{type:'text', text, annotations:[{
                    type:'speech_metadata', style:'Português brasileiro. Jornalismo esportivo, tom natural e claro, com uma pausa breve após a manchete.'
                }]}]}],
                response_format:{type:'audio'}, generation_config:{speech_config:[{voice}]}
            })
        });
        if (!response.ok) throw Error('TTS');
        const data = await response.json();
        const encoded = data.output_audio?.data ?? data.outputs?.find((v: {type:string}) => v.type === 'audio')?.data
            ?? data.steps?.flatMap((s: {content?: unknown[]}) => s.content || []).find((v: {type:string}) => v.type === 'audio')?.data;
        const mp3 = compress(Buffer.from(encoded, 'base64'));
        if (mp3.length > 4000000) throw Error('MP3');
        const batch = db.batch();
        const chunks = Math.ceil(mp3.length / 750000);
        for (let i = 0; i < chunks; i++) batch.set(chunk(i), {bytes:mp3.subarray(i*750000,(i+1)*750000)});
        batch.set(cache, {chunks});
        await batch.commit();
        return audio(mp3);
    } catch {
        await cache.delete();
        return fail(502);
    }
}
