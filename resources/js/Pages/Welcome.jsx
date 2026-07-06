import React, { useMemo } from 'react';
import { Head, Link } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import BlogCard from '@/Components/BlogCard';
import { Calendar, MapPin, ArrowRight, Users, Clock } from 'lucide-react';

const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
};

const OrgCard = ({ member, borderColor, badgeColor }) => (
    <div className={`flex flex-col items-center p-4 bg-white dark:bg-zinc-800/80 rounded-2xl shadow-sm hover:shadow-md transition-shadow border-t-4 ${borderColor} w-44 text-center`}>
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

/* ── tiny helper: vertical connector drawn with a simple div ── */
const VLine = ({ height = 40, className = '' }) => (
    <div className={`mx-auto ${className}`} style={{ width: 2, height, background: 'currentColor' }} />
);

/* ── horizontal + vertical T-connector for branching ── */
const HBranch = ({ count }) => {
    if (count <= 1) return <VLine height={40} className="text-slate-300 dark:text-zinc-700" />;
    return (
        <div className="relative w-full" style={{ height: 40 }}>
            {/* vertical stem from parent */}
            <div className="absolute left-1/2 top-0 -translate-x-1/2" style={{ width: 2, height: 20, background: 'currentColor' }} />
            {/* horizontal bar */}
            <div className="absolute top-[20px] left-0 right-0 mx-auto" style={{ height: 2, background: 'currentColor' }} />
        </div>
    );
};

/* ── Google Calendar-style date block ── */
const CalendarBlock = ({ dateStr }) => {
    const d = useMemo(() => new Date(dateStr), [dateStr]);
    const day = d.getDate();
    const monthShort = d.toLocaleDateString('id-ID', { month: 'short' }).toUpperCase();
    const dayName = d.toLocaleDateString('id-ID', { weekday: 'long' });
    const year = d.getFullYear();

    return (
        <div className="w-28 shrink-0 rounded-2xl overflow-hidden shadow-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800">
            {/* Red header bar like Google Calendar */}
            <div className="bg-blue-900 dark:bg-blue-800 text-white text-center py-1.5 text-[11px] font-bold tracking-widest uppercase">
                {monthShort} {year}
            </div>
            <div className="flex flex-col items-center py-3 gap-0.5">
                <span className="text-4xl font-black text-slate-900 dark:text-white leading-none">{day}</span>
                <span className="text-xs font-semibold text-slate-500 dark:text-zinc-400 capitalize">{dayName}</span>
            </div>
        </div>
    );
};

export default function Welcome({ latestBlogs = [], latestSongs = [], upcomingJadwal = null, orgStructure = null }) {
    return (
        <PublicLayout>
            <Head title="Beranda" />

            {/* Hero Section */}
            <section className="relative py-20 text-center overflow-hidden">
                <div className="absolute inset-0 -z-10 flex items-center justify-center opacity-30 blur-3xl">
                    <div className="h-[400px] w-[600px] rounded-full bg-gradient-to-r from-blue-900 to-slate-800"></div>
                </div>
                
                <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-6">
                    Persekutuan {" "}
                    <span className="bg-gradient-to-r from-blue-800 to-slate-900 bg-clip-text text-transparent dark:from-blue-400 dark:to-slate-300">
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
                            className="rounded-full bg-blue-900 px-8 py-4 text-base font-semibold text-white shadow-lg shadow-blue-900/20 hover:bg-blue-800 hover:scale-105 transition-all"
                        >
                            Jadwal Pelayanan Terdekat
                        </a>
                    ) : (
                        <Link 
                            href="/song"
                            className="rounded-full bg-blue-900 px-8 py-4 text-base font-semibold text-white shadow-lg shadow-blue-900/20 hover:bg-blue-800 hover:scale-105 transition-all"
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
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-900/10 text-blue-900 dark:text-blue-400 text-xs font-semibold uppercase tracking-wider justify-center">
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

            {/* ═══════════════ Struktur Kepengurusan ═══════════════ */}
            <section className="py-20 border-t border-slate-200/50 dark:border-zinc-900/50 bg-slate-50/50 dark:bg-zinc-900/20">
                <div className="max-w-6xl mx-auto px-4">
                    <div className="text-center mb-16">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-900/10 text-blue-900 dark:text-blue-400 text-xs font-semibold uppercase tracking-wider mb-3">
                            Bagan Organisasi
                        </div>
                        <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">Struktur Kepengurusan BPH</h2>
                    </div>

                    {(!orgStructure || (!orgStructure.leader?.length && !orgStructure.vice_leader?.length)) ? (
                        <div className="text-center py-12 text-slate-500 bg-white dark:bg-zinc-900 rounded-3xl border border-slate-200 dark:border-zinc-800">
                            Data struktur organisasi belum tersedia. Silakan hubungi administrator.
                        </div>
                    ) : (
                        <div className="flex flex-col items-center w-full">
                            {/* Level 1: Ketua */}
                            {orgStructure.leader?.length > 0 && (
                                <div className="flex flex-wrap justify-center gap-6">
                                    {orgStructure.leader.map(m => <OrgCard key={m.id} member={m} borderColor="border-blue-900 dark:border-blue-500" badgeColor="bg-blue-100 text-blue-900 dark:bg-blue-900/50 dark:text-blue-300" />)}
                                </div>
                            )}

                            {/* Connector: Ketua → Wakil */}
                            {orgStructure.vice_leader?.length > 0 && (
                                <VLine height={48} className="text-slate-300 dark:text-zinc-600" />
                            )}

                            {/* Level 2: Wakil Ketua */}
                            {orgStructure.vice_leader?.length > 0 && (
                                <div className="flex flex-wrap justify-center gap-6">
                                    {orgStructure.vice_leader.map(m => <OrgCard key={m.id} member={m} borderColor="border-slate-700 dark:border-slate-500" badgeColor="bg-slate-200 text-slate-700 dark:bg-slate-700/50 dark:text-slate-300" />)}
                                </div>
                            )}

                            {/* Connector: Wakil → Sekretaris/Bendahara */}
                            {(orgStructure.secretary?.length > 0 || orgStructure.treasurer?.length > 0) && (
                                <>
                                    <VLine height={32} className="text-slate-300 dark:text-zinc-600" />
                                    {/* Horizontal T-bar */}
                                    {(orgStructure.secretary?.length > 0 && orgStructure.treasurer?.length > 0) && (
                                        <div className="hidden md:block w-full max-w-md">
                                            <div className="mx-auto org-line" style={{ height: 2 }} />
                                        </div>
                                    )}
                                </>
                            )}

                            {/* Level 3: Sekretaris & Bendahara side by side */}
                            {(orgStructure.secretary?.length > 0 || orgStructure.treasurer?.length > 0) && (
                                <div className="flex flex-col md:flex-row justify-center items-start gap-8 md:gap-24 w-full max-w-4xl">
                                    {orgStructure.secretary?.length > 0 && (
                                        <div className="flex flex-col items-center">
                                            <VLine height={24} className="text-slate-300 dark:text-zinc-600 md:block hidden" />
                                            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">Sekretaris</h4>
                                            <div className="flex flex-wrap justify-center gap-4">
                                                {orgStructure.secretary.map(m => <OrgCard key={m.id} member={m} borderColor="border-emerald-600 dark:border-emerald-500" badgeColor="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300" />)}
                                            </div>
                                        </div>
                                    )}
                                    {orgStructure.treasurer?.length > 0 && (
                                        <div className="flex flex-col items-center">
                                            <VLine height={24} className="text-slate-300 dark:text-zinc-600 md:block hidden" />
                                            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">Bendahara</h4>
                                            <div className="flex flex-wrap justify-center gap-4">
                                                {orgStructure.treasurer.map(m => <OrgCard key={m.id} member={m} borderColor="border-sky-600 dark:border-sky-500" badgeColor="bg-sky-100 text-sky-700 dark:bg-sky-900/50 dark:text-sky-300" />)}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Connector: → Departments */}
                            {orgStructure.departments?.length > 0 && (
                                <VLine height={48} className="text-slate-300 dark:text-zinc-600" />
                            )}

                            {/* Level 4: Seksi-Seksi */}
                            {orgStructure.departments?.length > 0 && (
                                <div className="w-full max-w-5xl">
                                    <div className="text-center mb-6">
                                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-4 py-1 inline-block rounded-full border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">Seksi-Seksi</h4>
                                    </div>
                                    {/* Horizontal bar across all departments */}
                                    <div className="hidden md:block mx-12 mb-0 org-line" style={{ height: 2 }} />
                                    <div className="flex flex-wrap justify-center gap-6 pt-0 md:pt-6">
                                        {orgStructure.departments.map(m => (
                                            <div key={m.id} className="flex flex-col items-center">
                                                <VLine height={24} className="text-slate-300 dark:text-zinc-600 hidden md:block" />
                                                <OrgCard member={m} borderColor="border-indigo-600 dark:border-indigo-500" badgeColor="bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300" />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}


                </div>
            </section>

            {/* ═══════════════ Jadwal Ibadah ═══════════════ */}
            {upcomingJadwal && (
                <section id="jadwal" className="py-16 border-t border-slate-200/50 dark:border-zinc-900/50">
                    <div className="text-center mb-12">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-900/10 text-blue-900 dark:text-blue-400 text-xs font-semibold uppercase tracking-wider mb-3">
                            <Calendar className="h-4 w-4" /> Jadwal Ibadah
                        </div>
                        <h2 className="text-3xl font-extrabold tracking-tight">Pelayanan Mendatang</h2>
                    </div>

                    <div className="max-w-4xl mx-auto">
                        <div className="bg-white dark:bg-zinc-900 rounded-3xl shadow-lg border border-slate-200 dark:border-zinc-800 overflow-hidden">
                            <div className="flex flex-col md:flex-row">
                                {/* ── Left: Calendar Date + Info ── */}
                                <div className="flex-1 p-8 md:p-10">
                                    <div className="flex items-start gap-6 mb-6">
                                        {/* Google Calendar-style date block */}
                                        <CalendarBlock dateStr={upcomingJadwal.tanggal} />

                                        <div className="flex-1 pt-1 space-y-3">
                                            <div className="text-sm font-bold text-blue-900 dark:text-blue-400 uppercase tracking-wider">
                                                Ibadah Persekutuan
                                            </div>
                                            <h3 className="text-xl font-extrabold text-slate-900 dark:text-zinc-100">
                                                {new Date(upcomingJadwal.tanggal).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                                            </h3>
                                        </div>
                                    </div>

                                    <div className="space-y-3 text-slate-600 dark:text-zinc-400 pl-0 md:pl-[7.5rem]">
                                        <div className="flex items-center gap-3">
                                            <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
                                            <span><span className="font-semibold text-slate-700 dark:text-zinc-300">Lokasi:</span> {upcomingJadwal.tempat}</span>
                                        </div>
                                        {upcomingJadwal.keterangan && (
                                            <div className="flex items-start gap-3">
                                                <Clock className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                                                <span className="text-sm italic text-slate-500 dark:text-zinc-500">{upcomingJadwal.keterangan}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* ── Right: Petugas Ibadah ── */}
                                <div className="md:w-72 shrink-0 p-8 md:p-10 border-t md:border-t-0 md:border-l border-slate-100 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900/60">
                                    <h4 className="text-xs uppercase tracking-widest text-slate-400 font-bold mb-6 flex items-center gap-2">
                                        <Users className="h-4 w-4" /> Petugas
                                    </h4>
                                    <div className="space-y-4">
                                        <div className="p-4 rounded-xl bg-white dark:bg-zinc-800 border border-slate-100 dark:border-zinc-700/50 shadow-sm">
                                            <div className="text-[11px] text-slate-400 dark:text-zinc-500 mb-1 uppercase tracking-wider font-medium">MC</div>
                                            <div className="font-bold text-slate-800 dark:text-zinc-100">{upcomingJadwal.mc?.name || 'Belum Ditentukan'}</div>
                                        </div>
                                        <div className="p-4 rounded-xl bg-white dark:bg-zinc-800 border border-slate-100 dark:border-zinc-700/50 shadow-sm">
                                            <div className="text-[11px] text-slate-400 dark:text-zinc-500 mb-1 uppercase tracking-wider font-medium">Pemimpin Firman</div>
                                            <div className="font-bold text-slate-800 dark:text-zinc-100">{upcomingJadwal.pf?.name || 'Belum Ditentukan'}</div>
                                        </div>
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
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-900/10 text-blue-900 dark:text-blue-400 text-xs font-semibold uppercase tracking-wider mb-3">
                            Blog & Renungan
                        </div>
                        <h2 className="text-3xl font-extrabold tracking-tight">Renungan Terbaru</h2>
                    </div>
                    <Link 
                        href="/blog" 
                        className="group flex items-center gap-1 font-semibold text-sm text-blue-900 dark:text-blue-400 hover:text-blue-700"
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
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-900/10 text-blue-900 dark:text-blue-400 text-xs font-semibold uppercase tracking-wider mb-3">
                            Pujian & Penyembahan
                        </div>
                        <h2 className="text-3xl font-extrabold tracking-tight">Koleksi Lagu Terbaru</h2>
                    </div>
                    <Link 
                        href="/song" 
                        className="group flex items-center gap-1 font-semibold text-sm text-blue-900 dark:text-blue-400 hover:text-blue-700"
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
                        {latestSongs.map((song, index) => (
                            <Link 
                                key={song.id} 
                                href={`/song/${song.id}`}
                                className="group p-6 bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200/50 dark:border-zinc-800/50 shadow-sm hover:shadow-md hover:scale-[1.02] transition-all flex items-center justify-between"
                            >
                                <div className="space-y-1">
                                    <div className="text-xs font-bold text-slate-400 dark:text-zinc-500">{song.number ? `#${song.number}` : `#${song.chrono_number || song.id}`}</div>
                                    <div className="font-bold text-slate-800 dark:text-zinc-100 group-hover:text-blue-800 dark:group-hover:text-blue-400 transition-colors">{song.title}</div>
                                    {song.category && <div className="text-xs px-2 py-0.5 rounded bg-slate-100 dark:bg-zinc-800 w-fit text-slate-500 dark:text-zinc-400">{song.category}</div>}
                                </div>
                                <div className="h-10 w-10 rounded-full bg-blue-50 dark:bg-blue-950/50 flex items-center justify-center text-blue-900 dark:text-blue-400 text-xs font-extrabold">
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
