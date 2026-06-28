import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import { ArrowLeft, Plus, Minus, RotateCcw } from 'lucide-react';

export default function Show({ song }) {
    const scale = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    
    const [transposeAmount, setTransposeAmount] = useState(0);

    const handleTransposeUp = () => {
        setTransposeAmount((prev) => (prev === 11 ? 0 : prev + 1));
    };

    const handleTransposeDown = () => {
        setTransposeAmount((prev) => (prev === -11 ? 0 : prev - 1));
    };

    const handleReset = () => {
        setTransposeAmount(0);
    };

    // Helper to shift a chord string by semitones
    const shiftChord = (chord, semitones) => {
        if (semitones === 0) return chord;
        
        // Match root note and the rest of the chord descriptor (e.g. C#m7 -> C#, m7)
        const match = chord.match(/^([A-G]#?)(.*)$/);
        if (!match) return chord;

        const root = match[1];
        const suffix = match[2];

        // Locate current position in chromatic scale
        const index = scale.indexOf(root);
        if (index === -1) return chord;

        // Perform modulo arithmetic on semitones
        let newIndex = (index + semitones) % 12;
        if (newIndex < 0) newIndex += 12;

        return scale[newIndex] + suffix;
    };

    // Parser function to read line lyrics and render transpose chords dynamically
    const parseLyricsWithChords = (lyricsText, semitones) => {
        if (!lyricsText) return '';

        const lines = lyricsText.split('\n');

        return lines.map((line, lineIndex) => {
            // Find all instances of chords wrapped in brackets like [C] or [Am7]
            const regex = /\[([^\]]+)\]/g;
            const matches = [];
            let match;

            while ((match = regex.exec(line)) !== null) {
                matches.push({
                    chord: match[1],
                    index: match.index,
                    length: match[0].length
                });
            }

            if (matches.length === 0) {
                // Return plain lyric line
                return (
                    <div key={lineIndex} className="min-h-[1.5rem] py-0.5 text-slate-700 dark:text-zinc-300">
                        {line}
                    </div>
                );
            }

            // Construct two-line format: chord line (absolute spacing) + lyric line (clean of chord tokens)
            let lyricLine = '';
            let chordLine = '';
            let lastIdx = 0;

            matches.forEach((m) => {
                // Add text leading up to this chord
                const textSegment = line.substring(lastIdx, m.index);
                lyricLine += textSegment;
                
                // Align chord above the correct letter position
                chordLine += ' '.repeat(Math.max(0, lyricLine.length - chordLine.length));
                chordLine += shiftChord(m.chord, semitones);

                lastIdx = m.index + m.length;
            });

            // Add remaining line segment
            lyricLine += line.substring(lastIdx);

            return (
                <div key={lineIndex} className="py-1">
                    {/* Chord Line */}
                    <pre className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400 whitespace-pre leading-none select-none">
                        {chordLine}
                    </pre>
                    {/* Lyric Line */}
                    <div className="text-base text-slate-800 dark:text-zinc-200 mt-0.5">
                        {lyricLine || '\u00A0'}
                    </div>
                </div>
            );
        });
    };

    // Calculate current key name based on original key
    const getCurrentKey = () => {
        const index = scale.indexOf(song.base_key);
        if (index === -1) return song.base_key;
        
        let newIndex = (index + transposeAmount) % 12;
        if (newIndex < 0) newIndex += 12;
        
        return scale[newIndex];
    };

    return (
        <PublicLayout>
            <Head title={song.title} />

            <div className="max-w-2xl mx-auto space-y-8">
                {/* Back button */}
                <Link 
                    href="/song" 
                    className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 dark:text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                    <ArrowLeft className="h-4 w-4" /> Kembali ke Katalog
                </Link>

                {/* Song Meta Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/50 dark:border-zinc-800/50 pb-6">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-400 dark:text-zinc-500 bg-slate-100 dark:bg-slate-850 px-2 py-0.5 rounded">
                                {song.number || 'KJ 00'}
                            </span>
                            {song.category && (
                                <span className="text-xs bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 px-2.5 py-0.5 rounded-full font-bold">
                                    {song.category}
                                </span>
                            )}
                        </div>
                        <h1 className="text-3xl font-extrabold tracking-tight">
                            {song.title}
                        </h1>
                    </div>

                    {/* Transpose Controls Container */}
                    <div className="flex items-center gap-3 bg-white dark:bg-zinc-900 border border-slate-200/50 dark:border-zinc-800/50 p-2 rounded-2xl shadow-sm w-fit self-start sm:self-center">
                        <button 
                            onClick={handleTransposeDown}
                            className="p-2 bg-slate-100 dark:bg-zinc-800 rounded-xl hover:bg-slate-200 dark:hover:bg-zinc-700 transition-all active:scale-95"
                            title="Transpose Down"
                        >
                            <Minus className="h-4 w-4" />
                        </button>
                        
                        <div className="px-3 text-center min-w-[5.5rem] select-none">
                            <div className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Nada Dasar</div>
                            <div className="font-extrabold text-sm text-indigo-600 dark:text-indigo-400">{getCurrentKey()}</div>
                        </div>

                        <button 
                            onClick={handleTransposeUp}
                            className="p-2 bg-slate-100 dark:bg-zinc-800 rounded-xl hover:bg-slate-200 dark:hover:bg-zinc-700 transition-all active:scale-95"
                            title="Transpose Up"
                        >
                            <Plus className="h-4 w-4" />
                        </button>

                        {transposeAmount !== 0 && (
                            <button 
                                onClick={handleReset}
                                className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-xl transition-all"
                                title="Reset Original Key"
                            >
                                <RotateCcw className="h-4 w-4" />
                            </button>
                        )}
                    </div>
                </div>

                {/* Lyrics Content Display Card */}
                <div className="p-8 bg-white dark:bg-zinc-900 rounded-3xl border border-slate-200/50 dark:border-zinc-800/50 shadow-sm overflow-x-auto">
                    <div className="min-w-fit font-sans space-y-2">
                        {parseLyricsWithChords(song.lyrics, transposeAmount)}
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}
