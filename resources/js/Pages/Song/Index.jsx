import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import { Search, Music, ChevronRight, X } from 'lucide-react';

export default function Index({ songs = { data: [] }, categories = [], filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [baseKey, setBaseKey] = useState(filters.base_key || '');
    const [selectedCategory, setSelectedCategory] = useState(filters.category || '');

    const baseKeys = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

    const handleSearch = (e) => {
        e.preventDefault();
        router.get('/song', { search, base_key: baseKey, category: selectedCategory }, { preserveState: true, replace: true });
    };

    const handleBaseKeyChange = (key) => {
        const newKey = baseKey === key ? '' : key;
        setBaseKey(newKey);
        router.get('/song', { search, base_key: newKey, category: selectedCategory }, { preserveState: true, replace: true });
    };

    const handleCategoryClick = (category) => {
        const newCategory = selectedCategory === category ? '' : category;
        setSelectedCategory(newCategory);
        router.get('/song', { search, base_key: baseKey, category: newCategory }, { preserveState: true, replace: true });
    };

    return (
        <PublicLayout>
            <Head title="Katalog Lagu Pujian" />

            <div className="space-y-12">
                {/* Header */}
                <div className="text-center max-w-xl mx-auto space-y-4">
                    <h1 className="text-4xl font-extrabold tracking-tight">Katalog Lagu & Pujian</h1>
                    <p className="text-slate-600 dark:text-zinc-400">
                        Koleksi lirik lagu pujian persekutuan BOLU beserta chord gitar/keyboard yang dinamis.
                    </p>
                </div>

                {/* Filters */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 bg-white dark:bg-zinc-900 p-6 rounded-3xl border border-slate-200/50 dark:border-zinc-800/50 shadow-sm">
                    {/* Search bar */}
                    <form onSubmit={handleSearch} className="relative flex-1 max-w-md">
                        <input
                            type="text"
                            placeholder="Cari nomor lagu, judul, atau lirik..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-12 pr-10 py-3 rounded-full border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 focus:border-blue-900 focus:ring-blue-900 text-sm"
                        />
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                        {search && (
                            <button
                                type="button"
                                onClick={() => { setSearch(''); router.get('/song', { search: '', base_key: baseKey }, { replace: true }); }}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        )}
                    </form>

                    {/* Base key filters */}
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-400 mr-2">Nada Dasar:</span>
                        {baseKeys.map((key) => (
                            <button
                                key={key}
                                onClick={() => handleBaseKeyChange(key)}
                                className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold border transition-all ${
                                    baseKey === key
                                        ? 'bg-blue-900 border-blue-900 text-white shadow-sm shadow-blue-900/20'
                                        : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-800'
                                }`}
                            >
                                {key}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Category filters */}
                {categories.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-400 mr-2">Kategori:</span>
                        {categories.map((cat) => (
                            <button
                                key={cat}
                                onClick={() => handleCategoryClick(cat)}
                                className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all ${
                                    selectedCategory === cat
                                        ? 'bg-blue-900 border-blue-900 text-white shadow-sm shadow-blue-900/20'
                                        : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-800'
                                }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                )}

                {/* Song List */}
                {songs.data.length === 0 ? (
                    <div className="text-center py-20 text-slate-500 dark:text-zinc-500">
                        Tidak ada lagu pujian yang cocok dengan pencarian Anda.
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {songs.data.map((song, index) => {
                            const songNumber = song.number || song.chrono_number || song.id;
                            return (
                                <Link 
                                    key={song.id} 
                                    href={`/song/${song.id}`}
                                    className="group p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-slate-200/50 dark:border-zinc-800/50 shadow-sm hover:shadow-md hover:scale-[1.01] transition-all flex items-center justify-between"
                                >
                                    <div className="space-y-2 flex-1 pr-4">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-bold text-slate-400 dark:text-zinc-500 bg-slate-100 dark:bg-slate-850 px-2 py-0.5 rounded">
                                                #{songNumber}
                                            </span>
                                            {song.category && (
                                                <span className="text-xs text-blue-900 dark:text-blue-400 font-semibold">
                                                    {song.category}
                                                </span>
                                            )}
                                        </div>
                                        <h3 className="font-bold text-lg text-slate-800 dark:text-zinc-100 group-hover:text-blue-900 dark:group-hover:text-blue-400 transition-colors line-clamp-1">
                                            {song.title}
                                        </h3>
                                    </div>
                                    <div className="flex items-center gap-3 shrink-0">
                                        <div className="h-10 w-10 rounded-2xl bg-blue-50 dark:bg-blue-950/30 flex items-center justify-center text-blue-900 dark:text-blue-400 text-xs font-extrabold border border-blue-100/50 dark:border-blue-900/20">
                                            {song.base_key}
                                        </div>
                                        <ChevronRight className="h-5 w-5 text-slate-300 group-hover:text-blue-900 dark:group-hover:text-blue-400 transition-all group-hover:translate-x-0.5" />
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                )}

                {/* Pagination */}
                {songs.links && songs.links.length > 3 && (
                    <div className="flex items-center justify-center gap-2 pt-6">
                        {songs.links.map((link, index) => {
                            if (link.url === null) return null;
                            return (
                                <Link
                                    key={index}
                                    href={link.url}
                                    className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all border ${
                                        link.active
                                            ? 'bg-blue-900 border-blue-900 text-white'
                                            : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800'
                                    }`}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            );
                        })}
                    </div>
                )}
            </div>
        </PublicLayout>
    );
}
