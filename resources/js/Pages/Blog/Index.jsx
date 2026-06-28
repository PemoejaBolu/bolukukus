import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import BlogCard from '@/Components/BlogCard';
import { Search, X } from 'lucide-react';

export default function Index({ blogs = { data: [] }, categories = [], filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [selectedCategory, setSelectedCategory] = useState(filters.category || '');

    const handleSearch = (e) => {
        e.preventDefault();
        router.get('/blog', { search, category: selectedCategory }, { preserveState: true, replace: true });
    };

    const handleCategoryClick = (category) => {
        const newCategory = selectedCategory === category ? '' : category;
        setSelectedCategory(newCategory);
        router.get('/blog', { search, category: newCategory }, { preserveState: true, replace: true });
    };

    return (
        <PublicLayout>
            <Head title="Blog & Renungan" />

            <div className="space-y-12">
                {/* Header */}
                <div className="text-center max-w-xl mx-auto space-y-4">
                    <h1 className="text-4xl font-extrabold tracking-tight">Renungan & Dokumentasi</h1>
                    <p className="text-slate-600 dark:text-zinc-400">
                        Bagian media informasi, tulisan rohani, renungan mingguan, dan dokumentasi aktivitas persekutuan BOLU.
                    </p>
                </div>

                {/* Filters & Search */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white dark:bg-zinc-900 p-6 rounded-3xl border border-slate-200/50 dark:border-zinc-800/50 shadow-sm">
                    {/* Search */}
                    <form onSubmit={handleSearch} className="relative flex-1 max-w-md">
                        <input
                            type="text"
                            placeholder="Cari judul atau isi renungan..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-12 pr-10 py-3 rounded-full border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 focus:border-indigo-500 focus:ring-indigo-500 text-sm"
                        />
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                        {search && (
                            <button
                                type="button"
                                onClick={() => { setSearch(''); router.get('/blog', { search: '', category: selectedCategory }, { replace: true }); }}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        )}
                    </form>

                    {/* Category Badges */}
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-400 mr-2">Kategori:</span>
                        {categories.map((category) => (
                            <button
                                key={category}
                                onClick={() => handleCategoryClick(category)}
                                className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all ${
                                    selectedCategory === category
                                        ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm shadow-indigo-500/20'
                                        : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 hover:bg-slate-100 dark:hover:bg-slate-850'
                                }`}
                            >
                                {category}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Articles Grid */}
                {blogs.data.length === 0 ? (
                    <div className="text-center py-20 text-slate-500 dark:text-zinc-500">
                        Tidak ada renungan yang cocok dengan pencarian Anda.
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {blogs.data.map((blog) => (
                            <BlogCard key={blog.id} blog={blog} />
                        ))}
                    </div>
                )}

                {/* Pagination */}
                {blogs.links && blogs.links.length > 3 && (
                    <div className="flex items-center justify-center gap-2 pt-6">
                        {blogs.links.map((link, index) => {
                            if (link.url === null) return null;
                            return (
                                <Link
                                    key={index}
                                    href={link.url}
                                    className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all border ${
                                        link.active
                                            ? 'bg-indigo-600 border-indigo-600 text-white'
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
