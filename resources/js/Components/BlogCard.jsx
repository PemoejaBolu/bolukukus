import { Link } from '@inertiajs/react';
import { Calendar, User, BookOpen, ChevronRight } from 'lucide-react';

export default function BlogCard({ blog }) {
    return (
        <article className="group bg-white dark:bg-zinc-900 rounded-3xl border border-slate-200/50 dark:border-zinc-800/50 overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col h-full">
            <div className="aspect-video w-full bg-slate-100 dark:bg-zinc-800 relative overflow-hidden">
                {blog.thumbnail ? (
                    <img
                        src={`/storage/${blog.thumbnail}`}
                        alt={blog.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400 dark:text-zinc-600">
                        <BookOpen className="h-10 w-10 opacity-40" />
                    </div>
                )}
            </div>
            <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-3">
                    <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-zinc-400 font-medium">
                        <span className="flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5" />
                            {new Date(blog.published_at || blog.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                        <span className="flex items-center gap-1">
                            <User className="h-3.5 w-3.5" />
                            {blog.author?.name}
                        </span>
                    </div>
                    <h3 className="text-lg font-bold tracking-tight line-clamp-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        <Link href={`/blog/${blog.slug}`}>{blog.title}</Link>
                    </h3>
                </div>
                <div className="pt-4 border-t border-slate-100 dark:border-zinc-800/50 flex items-center justify-between">
                    {blog.category && (
                        <span className="text-xs bg-slate-100 dark:bg-zinc-800 px-3 py-1 rounded-full text-slate-600 dark:text-zinc-400 font-medium">
                            {blog.category}
                        </span>
                    )}
                    <Link
                        href={`/blog/${blog.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 ml-auto"
                    >
                        Baca <ChevronRight className="h-3.5 w-3.5" />
                    </Link>
                </div>
            </div>
        </article>
    );
}
