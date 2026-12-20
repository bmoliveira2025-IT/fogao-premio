export function spokenText(text: string) {
    return text.replace(/!\[[^\]]*\]\([^)]+\)/g, '')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/https?:\/\/\S+/gi, '')
        .replace(/[*＊_~#\x60]/g, '').replace(/^\s*[-•>]\s+/, '')
        .replace(/\s+/g, ' ').trim();
}

export function chooseVoice(voices: SpeechSynthesisVoice[], saved: string | null) {
    const score = (v: SpeechSynthesisVoice) =>
        (/^pt[-_]br/i.test(v.lang) ? 10 : 0) +
        (/natural|neural|premium|enhanced/i.test(v.name) ? 5 : /google/i.test(v.name) ? 2 : 0);
    return voices.find(v => v.name === saved) ??
        voices.filter(v => /^pt([-_]|$)/i.test(v.lang)).sort((a,b) => score(b) - score(a))[0];
}

export function narration(title: HTMLElement, body: HTMLElement) {
    const parts: {text: string; range: Range}[] = [];
    const headline = spokenText(title.textContent || '');
    const key = (s: string) => s.toLowerCase().replace(/[\s.!?…:]+$/g, '');
    const heading = document.createRange();
    heading.selectNodeContents(title);
    if (headline) parts.push({text: headline, range: heading});

    const root = body.querySelector('[data-narration]');
    if (!root) return parts;
    const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('pt-BR', {granularity: 'sentence'}) : null;
    // Keep inline emphasis in the same sentence and skip repeated editorial pull quotes.
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const blocks = new Map<Element, Text[]>();
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const parent = node.parentElement;
        if (!parent || parent.closest('script,style,button,blockquote,[hidden],[aria-hidden=true]')) continue;
        const block = parent.closest('p,h1,h2,h3,h4,li,div,td') || root;
        if (!blocks.has(block)) blocks.set(block, []);
        blocks.get(block)!.push(node as Text);
    }
    let first = true;
    for (const nodes of blocks.values()) {
        const raw = nodes.map(n => n.data).join('');
        if (first && key(spokenText(raw)) === key(headline)) continue;
        const position = (offset: number): [Text, number] => {
            for (const n of nodes) {
                if (offset <= n.length) return [n, offset];
                offset -= n.length;
            }
            throw new RangeError('Posição de leitura inválida');
        };
        const sentences = segmenter ? Array.from(segmenter.segment(raw)) :
            Array.from(raw.matchAll(/[^.!?]+[.!?]*/g), m => ({segment: m[0], index: m.index}));
        for (const {segment, index} of sentences) {
            const text = spokenText(segment);
            if (!text || !/[\p{L}\p{N}]/u.test(text) || (first && key(text) === key(headline))) continue;
            first = false;
            const range = document.createRange();
            range.setStart(...position(index));
            range.setEnd(...position(index + segment.trimEnd().length));
            parts.push({text, range});
        }
    }
    return parts;
}
