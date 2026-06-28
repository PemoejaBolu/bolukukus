import React from 'react';
import { Head, Link } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import BlogCard from '@/Components/BlogCard';
import { Calendar, MapPin, ArrowRight, Users } from 'lucide-react';

const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
};

const OrgCard = ({ member, borderColor, badgeColor }) => (
    <div className={`flex flex-col items-center p-4 bg-white dark:bg-zinc-800 rounded-2xl shadow-sm hover:shadow-md transition-shadow border-t-4 ${borderColor} w-44 text-center z-10`}>
        <div className="h-16 w-16 mb-3 rounded-full bg-slate-100 dark:bg-zinc-700 overflow-hidden flex items-center justify-center ring-4 ring-white dark:ring-zinc-800 shadow-sm shrink-0">
            {member.photo ? (
                <img src={member.photo.startsWith('http') ? member.photo : `/storage/${member.photo}`} alt={member.name} className="h-full w-full object-cover" />
            ) : (
                <span className="text-xl font-bold text-slate-400 dark:text-zinc-500">{getInitials(member.name)}</span>
            )}
        </div>
        <div className="font-bold text-sm text-slate-800 dark:text-zinc-100 leading-tight mb-2 line-clamp-2">{member.name}</div>
        <div className={`text-[10px] font-bold uppercase tracking-wide px-2 py-1 rounded-full ${badgeColor}`}>{member.role}</div>
    </div>
);

export default function Welcome({ latestBlogs = [], latestSongs = [], upcomingJadwal = null, orgStructure = null }) {
    return (
        <PublicLayout>
            <Head title="Beranda" />

            {/* Hero Section */}
            <section className="relative py-20 text-center overflow-hidden">
                <div className="absolute inset-0 -z-10 flex items-center justify-center opacity-30 blur-3xl">
                    <div className="h-[400px] w-[600px] rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"></div>
                </div>
                
                <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-6">
                    Persekutuan Keluarga{" "}
                    <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent dark:from-indigo-400 dark:to-violet-400">
                        BOLU
                    </span>
                </h1>
                
                <p className="max-w-2xl mx-auto text-lg text-slate-600 dark:text-zinc-400 mb-8 font-medium">
                    Wadah persekutuan, ibadah, dan kebersamaan Blok Tiga di bawah naungan Gereja Gumulan. Mari bertumbuh bersama dalam iman, kasih, dan pelayanan.
                </p>

                <div className="flex flex-wrap items-center justify-center gap-4">
                    {upcomingJadwal ? (
                        <a 
                            href="#jadwal"
                            className="rounded-full bg-indigo-600 px-8 py-4 text-base font-semibold text-white shadow-lg shadow-indigo-500/20 hover:bg-indigo-500 hover:scale-105 transition-all"
                        >
                            Jadwal Pelayanan Terdekat
                        </a>
                    ) : (
                        <Link 
                            href="/song"
                            className="rounded-full bg-indigo-600 px-8 py-4 text-base font-semibold text-white shadow-lg shadow-indigo-500/20 hover:bg-indigo-500 hover:scale-105 transition-all"
                        >
                            Lihat Lirik & Chord Lagu
                        </Link>
                    )}
                    <Link 
                        href="/blog"
                        className="rounded-full border border-slate-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 px-8 py-4 text-base font-semibold hover:bg-slate-100 dark:hover:bg-zinc-800 transition-all"
                    >
                        Baca Renungan
                    </Link>
                </div>
            </section>

            {/* About Section */}
            <section className="py-20 border-t border-slate-200/50 dark:border-zinc-900/50">
                <div className="max-w-4xl mx-auto text-center space-y-6 px-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-semibold uppercase tracking-wider justify-center">
                        <Users className="h-4 w-4" /> Tentang Kami
                    </div>
                    <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
                        Apa itu persekutuan BOLU?
                    </h2>
                    <p className="text-slate-600 dark:text-zinc-400 leading-relaxed text-lg">
                        BOLU merupakan singkatan dari <strong>Blok Tiga</strong>, sebuah organisasi persekutuan jemaat yang berakar pada Gereja Gumulan. Kami berfokus pada pembinaan persekutuan keluarga, pelayanan ibadah mingguan, kepedulian sosial, serta pengembangan minat bakat generasi muda di Blok Tiga.
                    </p>
                    <p className="text-slate-600 dark:text-zinc-400 leading-relaxed text-lg">
                        Melalui platform digital ini, kami berupaya mengintegrasikan jadwal pelayanan secara transparan, mendokumentasikan renungan rohani mingguan, serta menyediakan pusat chord lagu pujian interaktif bagi jemaat yang bertugas.
                    </p>
                </div>
            </section>

            {/* Struktur Kepengurusan */}
            <section className="py-20 border-t border-slate-200/50 dark:border-zinc-900/50 bg-slate-50/50 dark:bg-zinc-900/20">
                <div className="max-w-6xl mx-auto px-4">
                    <div className="text-center mb-16">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-3">
                            Bagan Organisasi
                        </div>
                        <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">Struktur Kepengurusan BPH</h2>
                    </div>

                    {(!orgStructure || (!orgStructure.leader?.length && !orgStructure.vice_leader?.length)) ? (
                        <div className="text-center py-12 text-slate-500 bg-white dark:bg-zinc-900 rounded-3xl border border-slate-200 dark:border-zinc-800">
                            Data struktur organisasi belum tersedia. Silakan hubungi administrator.
                        </div>
                    ) : (
                        <div className="flex flex-col items-center space-y-10 relative">
                            {/* Level 1: Ketua */}
                            {orgStructure.leader?.length > 0 && (
                                <div className="flex flex-wrap justify-center gap-6">
                                    {orgStructure.leader.map(m => <OrgCard key={m.id} member={m} borderColor="border-indigo-500" badgeColor="bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300" />)}
                                </div>
                            )}

                            {/* Level 2: Wakil Ketua */}
                            {orgStructure.vice_leader?.length > 0 && (
                                <div className="flex flex-wrap justify-center gap-6">
                                    {orgStructure.vice_leader.map(m => <OrgCard key={m.id} member={m} borderColor="border-violet-500" badgeColor="bg-violet-100 text-violet-700 dark:bg-violet-900/50 dark:text-violet-300" />)}
                                </div>
                            )}

                            {/* Level 3: Sekretaris & Bendahara */}
                            {(orgStructure.secretary?.length > 0 || orgStructure.treasurer?.length > 0) && (
                                <div className="flex flex-wrap justify-center gap-10 md:gap-20 w-full max-w-4xl relative">
                                    {orgStructure.secretary?.length > 0 && (
                                        <div className="flex flex-col items-center">
                                            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">Sekretaris</h4>
                                            <div className="flex flex-wrap justify-center gap-4">
                                                {orgStructure.secretary.map(m => <OrgCard key={m.id} member={m} borderColor="border-emerald-500" badgeColor="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300" />)}
                                            </div>
                                        </div>
                                    )}
                                    {orgStructure.treasurer?.length > 0 && (
                                        <div className="flex flex-col items-center">
                                            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">Bendahara</h4>
                                            <div className="flex flex-wrap justify-center gap-4">
                                                {orgStructure.treasurer.map(m => <OrgCard key={m.id} member={m} borderColor="border-amber-500" badgeColor="bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300" />)}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Level 4: Sie Persekutuan dll */}
                            {orgStructure.departments?.length > 0 && (
                                <div className="w-full max-w-5xl pt-10 mt-6 border-t-2 border-slate-200 dark:border-zinc-800 border-dashed">
                                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-6 text-center">Seksi-Seksi</h4>
                                    <div className="flex flex-wrap justify-center gap-6">
                                        {orgStructure.departments.map(m => <OrgCard key={m.id} member={m} borderColor="border-sky-500" badgeColor="bg-sky-100 text-sky-700 dark:bg-sky-900/50 dark:text-sky-300" />)}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}


                </div>
            </section>

            {/* Upcoming Schedule Section */}
            {upcomingJadwal && (
                <section id="jadwal" className="py-16 border-t border-slate-200/50 dark:border-zinc-900/50">
                    <div className="text-center mb-12">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-3">
                            Jadwal Ibadah
                        </div>
                        <h2 className="text-3xl font-extrabold tracking-tight">Pelayanan Mendatang</h2>
                    </div>

                    <div className="max-w-3xl mx-auto bg-gradient-to-br from-indigo-900 to-slate-900 text-white p-8 md:p-12 rounded-3xl shadow-xl border border-indigo-950 relative overflow-hidden">
                        <div className="absolute right-0 top-0 h-40 w-40 bg-indigo-500/10 rounded-full blur-2xl"></div>
                        
                        <div className="grid md:grid-cols-3 gap-8 items-center">
                            <div className="md:col-span-2 space-y-4">
                                <div className="flex items-center gap-2 text-indigo-300 font-semibold text-sm">
                                    <Calendar className="h-4 w-4" />
                                    <span>{new Date(upcomingJadwal.tanggal).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                                </div>
                                <div className="text-2xl font-bold flex items-center gap-2">
                                    <MapPin className="h-6 w-6 text-indigo-400 shrink-0" />
                                    <span>Lokasi: {upcomingJadwal.tempat}</span>
                                </div>
                                {upcomingJadwal.keterangan && (
                                    <p className="text-slate-300 text-sm italic">{upcomingJadwal.keterangan}</p>
                                )}
                            </div>
                            
                            <div className="space-y-4 bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/10">
                                <div className="text-xs uppercase tracking-wider text-slate-400 font-bold">Petugas Ibadah</div>
                                <div className="space-y-3">
                                    <div>
                                        <div className="text-xs text-indigo-300">Master of Ceremony (MC)</div>
                                        <div className="font-semibold text-sm">{upcomingJadwal.mc?.name || 'Belum Ditentukan'}</div>
                                    </div>
                                    <div className="border-t border-white/5 pt-2">
                                        <div className="text-xs text-indigo-300">Pemimpin Firman (PF)</div>
                                        <div className="font-semibold text-sm">{upcomingJadwal.pf?.name || 'Belum Ditentukan'}</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {/* Latest Blogs Section */}
            <section className="py-16 border-t border-slate-200/50 dark:border-zinc-900/50">
                <div className="flex items-end justify-between mb-10">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-3">
                            Blog & Renungan
                        </div>
                        <h2 className="text-3xl font-extrabold tracking-tight">Renungan Terbaru</h2>
                    </div>
                    <Link 
                        href="/blog" 
                        className="group flex items-center gap-1 font-semibold text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-500"
                    >
                        Semua Artikel <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                </div>

                {latestBlogs.length === 0 ? (
                    <div className="text-center py-12 text-slate-500 dark:text-zinc-500">
                        Belum ada artikel renungan yang diterbitkan.
                    </div>
                ) : (
                    <div className="grid md:grid-cols-3 gap-8">
                        {latestBlogs.map((blog) => (
                            <BlogCard key={blog.id} blog={blog} />
                        ))}
                    </div>
                )}
            </section>

            {/* Latest Songs Section */}
            <section className="py-16 border-t border-slate-200/50 dark:border-zinc-900/50">
                <div className="flex items-end justify-between mb-10">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-3">
                            Pujian & Penyembahan
                        </div>
                        <h2 className="text-3xl font-extrabold tracking-tight">Koleksi Lagu Terbaru</h2>
                    </div>
                    <Link 
                        href="/song" 
                        className="group flex items-center gap-1 font-semibold text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-500"
                    >
                        Cari Lagu Lain <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                </div>

                {latestSongs.length === 0 ? (
                    <div className="text-center py-12 text-slate-500 dark:text-zinc-500">
                        Belum ada lagu pujian yang ditambahkan.
                    </div>
                ) : (
                    <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
                        {latestSongs.map((song) => (
                            <Link 
                                key={song.id} 
                                href={`/song/${song.id}`}
                                className="group p-6 bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200/50 dark:border-zinc-800/50 shadow-sm hover:shadow-md hover:scale-[1.02] transition-all flex items-center justify-between"
                            >
                                <div className="space-y-1">
                                    <div className="text-xs font-bold text-slate-400 dark:text-zinc-500">{song.number || 'Lagu'}</div>
                                    <div className="font-bold text-slate-800 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{song.title}</div>
                                    {song.category && <div className="text-xs px-2 py-0.5 rounded bg-slate-100 dark:bg-zinc-800 w-fit text-slate-500 dark:text-zinc-400">{song.category}</div>}
                                </div>
                                <div className="h-10 w-10 rounded-full bg-indigo-50 dark:bg-indigo-950/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400 text-xs font-extrabold">
                                    {song.base_key}
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </section>
        </PublicLayout>
    );
}
