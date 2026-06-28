import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Calendar, MapPin, BookOpen, Music, ArrowRight } from 'lucide-react';

export default function Dashboard({ upcomingJadwal = null, recentBlogs = [], recentSongs = [] }) {
    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">
                    Dashboard
                </h2>
            }
        >
            <Head title="Dashboard" />

            <div className="py-8 space-y-8 max-w-5xl mx-auto">
                {/* Welcome */}
                <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 p-8 shadow-sm">
                    <h1 className="text-2xl font-bold text-slate-800 dark:text-zinc-100">
                        Selamat datang di Portal BOLU
                    </h1>
                    <p className="text-slate-500 dark:text-zinc-400 mt-2">
                        Akses informasi jadwal pelayanan, renungan, dan lagu pujian dengan cepat.
                    </p>
                </div>

                <div className="grid md:grid-cols-3 gap-6">
                    {/* Upcoming Schedule */}
                    <div className="md:col-span-2 bg-gradient-to-br from-indigo-900 to-slate-900 text-white p-6 rounded-2xl border border-indigo-950 shadow-sm">
                        <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
                            <Calendar className="h-5 w-5 text-indigo-400" />
                            Jadwal Pelayanan Terdekat
                        </h2>
                        {upcomingJadwal ? (
                            <div className="space-y-3">
                                <div className="flex items-center gap-2 text-indigo-300 text-sm">
                                    <Calendar className="h-4 w-4" />
                                    <span>{new Date(upcomingJadwal.tanggal).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                                </div>
                                <div className="flex items-center gap-2 text-lg font-semibold">
                                    <MapPin className="h-5 w-5 text-indigo-400 shrink-0" />
                                    <span>{upcomingJadwal.tempat}</span>
                                </div>
                                {upcomingJadwal.keterangan && (
                                    <p className="text-slate-300 text-sm italic">{upcomingJadwal.keterangan}</p>
                                )}
                            </div>
                        ) : (
                            <p className="text-slate-400 text-sm">Belum ada jadwal pelayanan mendatang.</p>
                        )}
                    </div>

                    {/* Quick Links */}
                    <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-6 rounded-2xl shadow-sm space-y-4">
                        <h2 className="font-bold text-slate-800 dark:text-zinc-100">Menu Cepat</h2>
                        <Link href="/blog" className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors">
                            <BookOpen className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                            <span className="font-medium text-sm">Blog & Renungan</span>
                            <ArrowRight className="h-4 w-4 ml-auto text-slate-400" />
                        </Link>
                        <Link href="/song" className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors">
                            <Music className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                            <span className="font-medium text-sm">Lagu Pujian</span>
                            <ArrowRight className="h-4 w-4 ml-auto text-slate-400" />
                        </Link>
                    </div>
                </div>

                {/* Recent Blogs */}
                {recentBlogs.length > 0 && (
                    <section>
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="font-bold text-lg text-slate-800 dark:text-zinc-100">Renungan Terbaru</h2>
                            <Link href="/blog" className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">Lihat Semua</Link>
                        </div>
                        <div className="grid md:grid-cols-3 gap-6">
                            {recentBlogs.map(blog => (
                                <Link key={blog.id} href={`/blog/${blog.slug}`} className="block p-4 bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 hover:shadow-md transition-shadow">
                                    <div className="text-xs text-slate-500 dark:text-zinc-400 mb-1">
                                        {new Date(blog.published_at || blog.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                                    </div>
                                    <h3 className="font-bold text-slate-800 dark:text-zinc-100 line-clamp-2">{blog.title}</h3>
                                    {blog.author && <div className="text-xs text-slate-400 mt-1">Oleh {blog.author.name}</div>}
                                </Link>
                            ))}
                        </div>
                    </section>
                )}

                {/* Recent Songs */}
                {recentSongs.length > 0 && (
                    <section>
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="font-bold text-lg text-slate-800 dark:text-zinc-100">Lagu Pujian</h2>
                            <Link href="/song" className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">Cari Lagu</Link>
                        </div>
                        <div className="grid md:grid-cols-4 gap-4">
                            {recentSongs.map(song => (
                                <Link key={song.id} href={`/song/${song.id}`} className="block p-4 bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 hover:shadow-md transition-shadow">
                                    <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400">{song.base_key}</div>
                                    <h3 className="font-bold text-slate-800 dark:text-zinc-100 text-sm line-clamp-1">{song.title}</h3>
                                    {song.category && <div className="text-xs text-slate-400 mt-1">{song.category}</div>}
                                </Link>
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
