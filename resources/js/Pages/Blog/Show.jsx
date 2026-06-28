import React from 'react';
import { Head, Link } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import { Calendar, User, ArrowLeft, BookOpen, Clock } from 'lucide-react';

export default function Show({ blog }) {
    // Basic reading time calculation helper
    const getReadingTime = (text) => {
        const wordsPerMinute = 200;
        const words = text ? text.split(/\s+/).length : 0;
        return Math.ceil(words / wordsPerMinute);
    };

    return (
        <PublicLayout>
            <Head title={blog.title} />

            <div className="max-w-3xl mx-auto space-y-8">
                {/* Back button */}
                <Link 
                    href="/blog" 
                    className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 dark:text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                    <ArrowLeft className="h-4 w-4" /> Kembali ke Blog
                </Link>

                {/* Article Header */}
                <div className="space-y-4">
                    {blog.category && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-bold uppercase tracking-wider">
                            {blog.category}
                        </span>
                    )}
                    
                    <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight leading-tight">
                        {blog.title}
                    </h1>

                    <div className="flex flex-wrap items-center gap-6 text-xs text-slate-500 dark:text-zinc-400 font-medium pt-2">
                        <span className="flex items-center gap-1.5">
                            <Calendar className="h-4 w-4 text-slate-400" />
                            {new Date(blog.published_at || blog.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </span>
                        <span className="flex items-center gap-1.5">
                            <User className="h-4 w-4 text-slate-400" />
                            Ditulis oleh {blog.author?.name}
                        </span>
                        <span className="flex items-center gap-1.5">
                            <Clock className="h-4 w-4 text-slate-400" />
                            Estimasi {getReadingTime(blog.content)} Menit Baca
                        </span>
                    </div>
                </div>

                {/* Thumbnail */}
                {blog.thumbnail && (
                    <div className="aspect-video w-full bg-slate-100 dark:bg-zinc-900 rounded-3xl overflow-hidden shadow-md">
                        <img 
                            src={`/storage/${blog.thumbnail}`} 
                            alt={blog.title} 
                            className="w-full h-full object-cover"
                        />
                    </div>
                )}

                {/* Article Content */}
                <article 
                    className="prose dark:prose-invert max-w-none leading-relaxed text-slate-700 dark:text-zinc-300 prose-headings:font-bold prose-a:text-indigo-600 dark:prose-a:text-indigo-400 hover:prose-a:underline"
                    dangerouslySetInnerHTML={{ __html: blog.content }}
                />
            </div>
        </PublicLayout>
    );
}
