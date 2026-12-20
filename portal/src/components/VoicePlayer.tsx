"use client";

import { useState, useLayoutEffect, useRef, type RefObject } from 'react';
import { Play, Pause, X, Volume2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { chooseVoice, narration } from '@/lib/narration';

type Voice = 'device' | 'Charon' | 'Kore';

interface VoicePlayerProps {
    startRef: RefObject<(() => void) | null>;
    cloudEnabled: boolean;
    articleId: string;
    titleRef: RefObject<HTMLElement | null>;
    bodyRef: RefObject<HTMLElement | null>;
    onClose: () => void;
}

function illuminate(range: Range) {
    const rect = range.getBoundingClientRect();
    if (rect.top < 100 || rect.bottom > window.innerHeight - 180) {
        window.scrollBy({top: rect.top - window.innerHeight * 0.33,
            behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    }
    if ('highlights' in CSS && typeof Highlight !== 'undefined') {
        CSS.highlights.set('narration', new Highlight(range));
        return () => CSS.highlights.delete('narration');
    }
    const lines = Array.from(range.getClientRects(), r => {
        const line = document.createElement('div');
        Object.assign(line.style, {position:'absolute', pointerEvents:'none', zIndex:'10',
            top:r.top + window.scrollY + 'px', left:r.left + window.scrollX + 'px',
            width:r.width + 'px', height:r.height + 'px', background:'#ffc40055', boxShadow:'0 0 8px #ffc40077'});
        document.body.append(line);
        return line;
    });
    return () => lines.forEach(line => line.remove());
}

export default function VoicePlayer({ startRef, cloudEnabled, articleId, titleRef, bodyRef, onClose }: VoicePlayerProps) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [speed, setSpeed] = useState(1);
    const [error, setError] = useState(false);
    const controls = useRef<{toggle: () => void; stop: () => void} | null>(null);

    const [voice] = useState<Voice>(() => {
        try {
            const stored = localStorage.getItem('narrator');
            if (stored === 'Charon' || stored === 'Kore') return stored;
        } catch { /* Storage unavailable */ }
        return 'device';
    });
    const useDevice = !cloudEnabled && voice !== 'device';
    const [fallback, setFallback] = useState(useDevice ? 'Vozes de IA desativadas. Usando voz do aparelho.' : '');
    const [waiting, setWaiting] = useState(cloudEnabled && voice !== 'device');
    const [needsTap, setNeedsTap] = useState(false);

    useLayoutEffect(() => {
        if (!titleRef.current || !bodyRef.current) return;
        const parts = narration(titleRef.current, bodyRef.current);

        if (voice !== 'device' && !fallback) {
            const controller = new AbortController();
            const player = new Audio();
            let url = '';
            let clear: (() => void) | undefined;
            let active = -1;
            let total = 0;
            const ends = parts.map(part => total += part.text.length + 5);
            const stop = () => {
                controller.abort();
                player.pause();
                clear?.();
                if (url) URL.revokeObjectURL(url);
                setIsPlaying(false);
            };
            const play = () => player.play().catch(() => {
                if (!controller.signal.aborted) setNeedsTap(true);
            });
            const sync = () => {
                if (!player.duration || controller.signal.aborted) return;
                const progress = player.currentTime / player.duration * total;
                const index = ends.findIndex(end => end > progress);
                if (index < 0 || index === active) return;
                clear?.();
                active = index;
                clear = illuminate(parts[index].range);
            };
            player.ontimeupdate = sync;
            player.onplaying = () => { setNeedsTap(false); setIsPlaying(true); sync(); };
            player.onpause = () => setIsPlaying(false);
            player.onended = () => { clear?.(); active = -1; setIsPlaying(false); };
            player.onerror = () => {
                if (!controller.signal.aborted) setFallback('Falha no áudio. Usando voz do aparelho.');
            };
            controls.current = {stop, toggle: () => player.paused ? play() : player.pause()};

            startRef.current = () => {
                fetch('/api/narration', {
                    method:'POST', signal:controller.signal, headers:{'Content-Type':'application/json'},
                    body:JSON.stringify({id:articleId, voice})
                }).then(async response => {
                    if (controller.signal.aborted) return;
                    if (!response.ok) {
                        setWaiting(false);
                        setFallback(response.status === 503 ? 'Vozes de IA desativadas. Usando voz do aparelho.'
                            : 'Voz de IA indisponível. Usando voz do aparelho.');
                        return;
                    }
                    const blob = await response.blob();
                    if (controller.signal.aborted) return;
                    player.src = url = URL.createObjectURL(blob);
                    try { player.playbackRate = Number(localStorage.getItem('voiceSpeed')) || 1; } catch {}
                    setSpeed(player.playbackRate);
                    play();
                }).catch(() => {
                    if (!controller.signal.aborted) setFallback('Sem conexão. Usando voz do aparelho.');
                }).finally(() => {
                    if (!controller.signal.aborted) setWaiting(false);
                });
            };
            return () => { startRef.current = null; controls.current = null; stop(); };
        }
        if (!window.speechSynthesis) {
            queueMicrotask(() => setError(true));
            return;
        }
        const synth = window.speechSynthesis;

        let rate = 1;
        let saved = null as string | null;
        try {
            rate = Number(localStorage.getItem('voiceSpeed')) || 1;
            saved = localStorage.getItem('voiceName');
        } catch { /* Browser storage disabled */ }

        let current: SpeechSynthesisUtterance | null = null;
        let clear: (() => void) | undefined;
        let paused = false;
        let timer: number | undefined;
        let useDefault = Boolean(fallback);
        let retryVoice: SpeechSynthesisVoice | undefined;
        const stop = () => {
            window.clearTimeout(timer);
            current = null;
            paused = false;
            clear?.();
            synth.cancel();
            setWaiting(false);
            setIsPlaying(false);
        };
        const speak = (index: number, retry = false) => {
            window.clearTimeout(timer);
            clear?.();
            const part = parts[index];
            if (!part) {
                current = null;
                setWaiting(false);
                setIsPlaying(false);
                return;
            }
            const utterance = new SpeechSynthesisUtterance(part.text);
            current = utterance;
            // Let the OS pick its working PT-BR engine for disabled cloud choices.
            const selected = useDefault ? retryVoice : chooseVoice(synth.getVoices(), saved);
            utterance.lang = selected?.lang || 'pt-BR';
            if (selected) utterance.voice = selected;
            setSpeed(rate);
            utterance.rate = rate;
            const failed = () => {
                if (current !== utterance) return;
                stop();
                if (retry) {
                    setError(true);
                    return;
                }
                useDefault = true;
                retryVoice = selected ? undefined : synth.getVoices().find(v =>
                    v.localService && /^pt[-_]br/i.test(v.lang));
                speak(index, true);
            };
            utterance.onstart = () => {
                if (current !== utterance) return;
                window.clearTimeout(timer);
                setWaiting(false);
                setIsPlaying(true);
                clear = illuminate(part.range);
            };
            utterance.onend = () => {
                if (current === utterance) speak(index + 1);
            };
            utterance.onerror = failed;
            setError(false);
            if (index === 0 || retry) setWaiting(true);
            timer = window.setTimeout(failed, 5000);
            try { synth.speak(utterance); } catch { failed(); }
        };
        controls.current = {stop, toggle() {
            if (!current) return speak(0);
            if (paused) synth.resume();
            else {
                window.clearTimeout(timer);
                synth.pause();
            }
            paused = !paused;
            setIsPlaying(!paused);
        }};
        startRef.current = () => {
            if (synth.speaking || synth.pending) synth.cancel();
            if (synth.paused) synth.resume();
            speak(0);
        };
        // A failed cloud request switches to native speech after the tap.
        if (cloudEnabled && fallback) startRef.current();
        return () => {
            startRef.current = null;
            controls.current = null;
            stop();
        };
    }, [titleRef, bodyRef, articleId, voice, fallback, startRef, cloudEnabled]);

    return (
        <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-24 left-4 right-4 z-[49] lg:left-1/2 lg:-translate-x-1/2 lg:max-w-md lg:bottom-auto lg:top-24"
        >
            <style>{`::highlight(narration) {
  background-color: #ffe681;
  color: #18181b;
  text-shadow: 0 0 7px #ffcb36;
}`}</style>
            <div className="bg-zinc-900 backdrop-blur-xl border border-premium-gold/15 rounded-xl p-3 shadow-2xl">
                <p role="status" className="mb-2 text-xs text-amber-200 empty:hidden">{error ? "Não foi possível iniciar a voz. Confira a síntese de fala em português no aparelho." : waiting ? "Preparando narração…" : fallback || (needsTap ? "Toque em reproduzir para ouvir." : "")}</p>
                <div className="flex items-center justify-between">

                <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full bg-premium-gold flex items-center justify-center shadow-lg shadow-premium-gold/20 animate-pulse-slow">
                        <Volume2 size={16} className="text-black" />
                    </div>
                    <div>
                        <h4 className="text-[10px] font-black text-white uppercase tracking-widest">{error ? 'Áudio indisponível' : isPlaying ? 'Lendo notícia' : 'Ouvir notícia'}</h4>
                        <span className="text-[9px] text-white/80 font-medium">Velocidade {speed}x</span>
                    </div>
                </div>

                <div className="flex items-center space-x-2">
                    <button
                        disabled={waiting} aria-label={isPlaying ? "Pausar leitura" : "Ouvir notícia"} onClick={() => controls.current?.toggle()}
                        className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors text-white"
                    >
                        {isPlaying ? <Pause size={14} className="fill-white" /> : <Play size={14} className="fill-white ml-0.5" />}
                    </button>

                    <div className="w-px h-6 bg-premium-gold/20 mx-1"></div>

                    <button
                        onClick={() => { controls.current?.stop(); onClose(); }}
                        className="w-8 h-8 rounded-full hover:bg-red-500/20 flex items-center justify-center transition-colors text-white/40 hover:text-red-400"
                    >
                        <X size={16} aria-label="Fechar leitura" />
                    </button>
                </div>

            </div>
            </div>
        </motion.div>
    );
}
