"use client";

import { useState, useEffect, useRef, type RefObject } from 'react';
import { Play, Pause, X, Volume2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { chooseVoice, narration } from '@/lib/narration';

interface VoicePlayerProps {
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

export default function VoicePlayer({ titleRef, bodyRef, onClose }: VoicePlayerProps) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [speed, setSpeed] = useState(1);
    const [error, setError] = useState(false);
    const controls = useRef<{toggle: () => void; stop: () => void} | null>(null);

    useEffect(() => {
        if (!window.speechSynthesis || !titleRef.current || !bodyRef.current) {
            setError(true);
            return;
        }
        const synth = window.speechSynthesis;
        const parts = narration(titleRef.current, bodyRef.current);
        let rate = 1;
        let saved = null as string | null;
        try {
            rate = Number(localStorage.getItem('voiceSpeed')) || 1;
            saved = localStorage.getItem('voiceName');
        } catch { /* Browser storage disabled */ }
        setSpeed(rate);
        let current: SpeechSynthesisUtterance | null = null;
        let clear: (() => void) | undefined;
        let paused = false;
        let started = false;
        const stop = () => {
            started = true;
            current = null;
            paused = false;
            clear?.();
            synth.cancel();
            setIsPlaying(false);
        };
        const speak = (index: number) => {
            clear?.();
            const part = parts[index];
            if (!part) {
                current = null;
                setIsPlaying(false);
                return;
            }
            const utterance = new SpeechSynthesisUtterance(part.text);
            current = utterance;
            const voice = chooseVoice(synth.getVoices(), saved);
            utterance.lang = voice?.lang || 'pt-BR';
            if (voice) utterance.voice = voice;
            utterance.rate = rate;
            utterance.onstart = () => {
                if (current === utterance) clear = illuminate(part.range);
            };
            utterance.onend = () => {
                if (current === utterance) speak(index + 1);
            };
            utterance.onerror = () => {
                if (current !== utterance) return;
                stop();
                setError(true);
            };
            setError(false);
            setIsPlaying(true);
            synth.speak(utterance);
        };
        const start = () => {
            if (started) return;
            started = true;
            speak(0);
        };
        controls.current = {stop, toggle() {
            started = true;
            if (!current) return speak(0);
            if (paused) synth.resume();
            else synth.pause();
            paused = !paused;
            setIsPlaying(!paused);
        }};
        const timer = window.setTimeout(start, synth.getVoices().length ? 0 : 550);
        synth.addEventListener('voiceschanged', start);
        return () => {
            window.clearTimeout(timer);
            synth.removeEventListener('voiceschanged', start);
            controls.current = null;
            stop();
        };
    }, [titleRef, bodyRef]);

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
            <div className="bg-zinc-900/90 backdrop-blur-xl border border-premium-gold/15 rounded-xl p-3 shadow-2xl flex items-center justify-between">

                <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full bg-premium-gold flex items-center justify-center shadow-lg shadow-premium-gold/20 animate-pulse-slow">
                        <Volume2 size={16} className="text-black" />
                    </div>
                    <div>
                        <h4 className="text-[10px] font-black text-white uppercase tracking-widest">{error ? 'Áudio indisponível' : isPlaying ? 'Lendo notícia' : 'Ouvir notícia'}</h4>
                        <span className="text-[9px] text-white/40 font-medium">Velocidade {speed}x</span>
                    </div>
                </div>

                <div className="flex items-center space-x-2">
                    <button
                        aria-label={isPlaying ? "Pausar leitura" : "Ouvir notícia"} onClick={() => controls.current?.toggle()}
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
        </motion.div>
    );
}
