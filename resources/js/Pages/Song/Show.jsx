import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import { ArrowLeft, Plus, Minus, RotateCcw } from 'lucide-react';

export default function Show({ song }) {
    const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    // Mapping for flat notation → sharp
    const FLAT_MAP = { 'Db': 'C#', 'Eb': 'D#', 'Fb': 'E', 'Gb': 'F#', 'Ab': 'G#', 'Bb': 'A#', 'Cb': 'B' };

    const [transposeAmount, setTransposeAmount] = useState(0);

    const handleTransposeUp = () => setTransposeAmount(prev => (prev + 1) % 12);
    const handleTransposeDown = () => setTransposeAmount(prev => ((prev - 1) % 12 + 12) % 12);
    const handleReset = () => setTransposeAmount(0);

    /**
     * Transpose a single chord token like "C#m7", "F#m", "Bb", "G/B", etc.
     * Handles slash chords (e.g. D/F#).
     */
    const transposeChord = (chord, semitones) => {
        if (semitones === 0) return chord;

        // Handle slash chords like D/F#
        if (chord.includes('/')) {
            const parts = chord.split('/');
            return parts.map(p => transposeChord(p, semitones)).join('/');
        }

        // Match root (A-G, optional # or b) + suffix (m, 7, sus4, dim, etc.)
        const match = chord.match(/^([A-G][#b]?)(.*)/);
        if (!match) return chord;

        let root = match[1];
        const suffix = match[2];

        // Normalize flat to sharp
        if (FLAT_MAP[root]) root = FLAT_MAP[root];

        const idx = NOTES.indexOf(root);
        if (idx === -1) return chord;

        const newIdx = ((idx + semitones) % 12 + 12) % 12;
        return NOTES[newIdx] + suffix;
    };

    /**
     * Calculate the current key after transpose
     */
    const getCurrentKey = () => {
        return transposeChord(song.base_key, transposeAmount);
    };

    /**
     * Regex that matches chord tokens.
     * A chord is an uppercase letter A-G, optionally followed by # or b,
     * then optional quality suffixes like m, 7, maj, sus, add, dim, aug, etc.
     */
    const CHORD_REGEX = /^[A-G][#b]?(?:m|maj|min|dim|aug|sus[24]?|add)?[0-9]?(?:\/[A-G][#b]?)?$/;

    /**
     * Determines if a line is entirely made up of chord tokens (a "chord-only line").
     * e.g. "D     A     G" or "Bm  F#m   G   A"
     */
    const isChordLine = (line) => {
        const trimmed = line.trim();
        if (!trimmed) return false;
        const tokens = trimmed.split(/\s+/);
        // A chord line must have all tokens be valid chords
        return tokens.every(token => CHORD_REGEX.test(token));
    };

    /**
     * Checks if a line is a section header like [Verse], [Chorus], [Bridge], [Intro], etc.
     */
    const isSectionHeader = (line) => {
        return /^\s*\[.+\]\s*$/.test(line.trim());
    };

    /**
     * Parse the lyrics text and produce structured blocks.
     * The lyrics format is:
     *   [Verse]
     *   D     A     G
     *   Hari ini hari yang telah
     *   A          D     A     G
     *   Dijadikan Tuhan, mari kita bersuka
     *
     * We pair chord lines with their following lyric lines.
     */
    const parseLyrics = (text) => {
        if (!text) return [];

        const lines = text.split('\n');
        const blocks = [];
        let i = 0;

        while (i < lines.length) {
            const line = lines[i];

            // Empty lines → spacing
            if (line.trim() === '') {
                blocks.push({ type: 'empty' });
                i++;
                continue;
            }

            // Section headers [Verse], [Chorus], etc.
            if (isSectionHeader(line)) {
                const label = line.trim().replace(/^\[|\]$/g, '');
                blocks.push({ type: 'section', label });
                i++;
                continue;
            }

            // Chord line followed by a lyric line
            if (isChordLine(line)) {
                const chordLine = line;
                // Check if next line is a lyric line (not chord-only, not empty, not section header)
                const nextLine = lines[i + 1];
                if (nextLine !== undefined && nextLine.trim() !== '' && !isChordLine(nextLine) && !isSectionHeader(nextLine)) {
                    blocks.push({ type: 'chord-lyric', chords: chordLine, lyrics: nextLine });
                    i += 2;
                } else {
                    // Chord-only line with no lyric underneath
                    blocks.push({ type: 'chord-only', chords: chordLine });
                    i++;
                }
                continue;
            }

            // If we also support inline [chord] notation: "[G] Sungguh ku [C] bangga..."
            if (/\[[A-G]/.test(line)) {
                blocks.push({ type: 'inline-chords', text: line });
                i++;
                continue;
            }

            // Plain lyric line (no chords above)
            blocks.push({ type: 'lyric', text: line });
            i++;
        }

        return blocks;
    };

    /**
     * Render a chord line: find each chord token and transpose it,
     * preserving the original spacing/positions.
     */
    const renderChordLine = (chordLine, semitones) => {
        // Replace chord tokens in-place while preserving whitespace positions
        const result = chordLine.replace(/([A-G][#b]?(?:m|maj|min|dim|aug|sus[24]?|add)?[0-9]?(?:\/[A-G][#b]?)?)/g, (match) => {
            return transposeChord(match, semitones);
        });
        return result;
    };

    /**
     * Render inline chord notation: [C] text [Am] text
     */
    const renderInlineChords = (line, semitones) => {
        const regex = /\[([^\]]+)\]/g;
        const matches = [];
        let match;

        while ((match = regex.exec(line)) !== null) {
            matches.push({ chord: match[1], index: match.index, length: match[0].length });
        }

        if (matches.length === 0) {
            return { chordLine: '', lyricLine: line };
        }

        let lyricLine = '';
        let chordLine = '';
        let lastIdx = 0;

        matches.forEach((m) => {
            const textSegment = line.substring(lastIdx, m.index);
            lyricLine += textSegment;
            chordLine += ' '.repeat(Math.max(0, lyricLine.length - chordLine.length));
            chordLine += transposeChord(m.chord, semitones);
            lastIdx = m.index + m.length;
        });

        lyricLine += line.substring(lastIdx);

        return { chordLine, lyricLine };
    };

    const renderBlock = (block, idx) => {
        switch (block.type) {
            case 'empty':
                return <div key={idx} className="h-4" />;

            case 'section':
                return (
                    <div key={idx} className="mt-6 mb-3 first:mt-0">
                        <span className="inline-block text-sm font-bold text-slate-500 dark:text-zinc-400 bg-slate-100 dark:bg-zinc-800 px-3 py-1 rounded-lg">
                            {block.label}
                        </span>
                    </div>
                );

            case 'chord-lyric':
                return (
                    <div key={idx} className="mb-0.5">
                        <pre className="text-sm font-bold text-blue-600 dark:text-blue-400 whitespace-pre leading-snug select-all font-mono">
                            {renderChordLine(block.chords, transposeAmount)}
                        </pre>
                        <div className="text-slate-800 dark:text-zinc-200 whitespace-pre leading-snug">
                            {block.lyrics}
                        </div>
                    </div>
                );

            case 'chord-only':
                return (
                    <pre key={idx} className="text-sm font-bold text-blue-600 dark:text-blue-400 whitespace-pre leading-snug select-all font-mono mb-0.5">
                        {renderChordLine(block.chords, transposeAmount)}
                    </pre>
                );

            case 'inline-chords': {
                const { chordLine, lyricLine } = renderInlineChords(block.text, transposeAmount);
                return (
                    <div key={idx} className="mb-0.5">
                        {chordLine && (
                            <pre className="text-sm font-bold text-blue-600 dark:text-blue-400 whitespace-pre leading-snug select-all font-mono">
                                {chordLine}
                            </pre>
                        )}
                        <div className="text-slate-800 dark:text-zinc-200 whitespace-pre leading-snug">
                            {lyricLine || '\u00A0'}
                        </div>
                    </div>
                );
            }

            case 'lyric':
                return (
                    <div key={idx} className="text-slate-800 dark:text-zinc-200 whitespace-pre leading-snug mb-0.5">
                        {block.text}
                    </div>
                );

            default:
                return null;
        }
    };

    const blocks = parseLyrics(song.lyrics);
    const reffLyrics = song.custom_fields?.reff || null;
    const reffBlocks = reffLyrics ? parseLyrics(reffLyrics) : null;

    return (
        <PublicLayout>
            <Head title={song.title} />

            <div className="max-w-2xl mx-auto space-y-8">
                {/* Back button */}
                <Link
                    href="/song"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 dark:text-zinc-400 hover:text-blue-900 dark:hover:text-blue-400 transition-colors"
                >
                    <ArrowLeft className="h-4 w-4" /> Kembali ke Katalog
                </Link>

                {/* Song Meta Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/50 dark:border-zinc-800/50 pb-6">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-400 dark:text-zinc-500 bg-slate-100 dark:bg-zinc-800 px-2 py-0.5 rounded">
                                #{song.number || song.chrono_number || song.id}
                            </span>
                            {song.category && (
                                <span className="text-xs bg-blue-900/10 text-blue-900 dark:text-blue-400 px-2.5 py-0.5 rounded-full font-bold">
                                    {song.category}
                                </span>
                            )}
                        </div>
                        <h1 className="text-3xl font-extrabold tracking-tight">
                            {song.title}
                        </h1>
                    </div>

                    {/* Transpose Controls */}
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
                            <div className="font-extrabold text-sm text-blue-900 dark:text-blue-400">{getCurrentKey()}</div>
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

                {/* Lyrics Content */}
                <div className="p-6 sm:p-8 bg-white dark:bg-zinc-900 rounded-3xl border border-slate-200/50 dark:border-zinc-800/50 shadow-sm overflow-x-auto">
                    <div className="min-w-fit font-mono text-[15px] leading-relaxed">
                        {blocks.map((block, idx) => renderBlock(block, idx))}

                        {reffBlocks && (
                            <>
                                <div className="mt-6 mb-3">
                                    <span className="inline-block text-sm font-bold text-blue-900 dark:text-blue-400 bg-blue-900/10 dark:bg-blue-900/20 px-3 py-1 rounded-lg">
                                        Reff
                                    </span>
                                </div>
                                {reffBlocks.map((block, idx) => renderBlock(block, `reff-${idx}`))}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}
