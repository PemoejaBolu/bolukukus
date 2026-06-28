import DeveloperLayout from '@/Layouts/DeveloperLayout';
import { Head, Link } from '@inertiajs/react';
import { Users, BookOpen, Music, Calendar, Plus, ArrowRight, Clock, MapPin, User } from 'lucide-react';

const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
};

const OrgCard = ({ member, borderColor, badgeColor }) => (
    <div className={`flex flex-col items-center p-4 bg-white dark:bg-white dark:bg-slate-900 rounded-2xl shadow-sm border-t-4 ${borderColor} w-44 text-center z-10 border border-slate-200 dark:border-border`}>
        <div className="h-16 w-16 mb-3 rounded-full bg-slate-100 dark:bg-slate-100 dark:bg-slate-800 overflow-hidden flex items-center justify-center ring-4 ring-white dark:ring-slate-900 shadow-sm shrink-0">
            {member.photo ? (
                <img src={member.photo.startsWith('http') ? member.photo : `/storage/${member.photo}`} alt={member.name} className="h-full w-full object-cover" />
            ) : (
                <span className="text-xl font-bold text-slate-500 dark:text-slate-500 dark:text-slate-400">{getInitials(member.name)}</span>
            )}
        </div>
        <div className="font-bold text-sm text-slate-900 dark:text-slate-900 dark:text-white leading-tight mb-2 line-clamp-2">{member.name}</div>
        <div className={`text-[10px] font-bold uppercase tracking-wide px-2 py-1 rounded-full ${badgeColor}`}>{member.role}</div>
    </div>
);

export default function AdminDashboard({ stats, upcomingSchedules, orgStructure }) {
    const statCards = [
        { label: 'Anggota Aktif', value: stats.total_members, icon: Users, color: 'from-violet-500/10 to-purple-500/10 dark:from-violet-500/20 dark:to-purple-500/20', border: 'border-violet-200 dark:border-violet-500/30', text: 'text-violet-600 dark:text-violet-400', href: '/admin/members' },
        { label: 'Lagu Terbit', value: stats.total_songs, icon: Music, color: 'from-amber-500/10 to-orange-500/10 dark:from-amber-500/20 dark:to-orange-500/20', border: 'border-amber-200 dark:border-amber-500/30', text: 'text-amber-600 dark:text-amber-400', href: '/admin/songs' },
        { label: 'Artikel Terbit', value: stats.total_blogs, icon: BookOpen, color: 'from-sky-500/10 to-blue-500/10 dark:from-sky-500/20 dark:to-blue-500/20', border: 'border-sky-200 dark:border-sky-500/30', text: 'text-sky-600 dark:text-sky-400', href: '/admin/blogs' },
        { label: 'Total Jadwal', value: stats.total_jadwals, icon: Calendar, color: 'from-emerald-500/10 to-teal-500/10 dark:from-emerald-500/20 dark:to-teal-500/20', border: 'border-emerald-200 dark:border-emerald-500/30', text: 'text-emerald-600 dark:text-emerald-400', href: '/admin/jadwals' },
    ];

    const statusStyles = {
        scheduled: 'bg-blue-500/10 text-blue-600 dark:text-primary border-blue-200 dark:border-primary/20',
        completed: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20',
        cancelled: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-200 dark:border-red-500/20',
    };

    const statusLabels = {
        scheduled: 'Dijadwalkan',
        completed: 'Selesai',
        cancelled: 'Dibatalkan',
    };

    return (
        <DeveloperLayout header="Dashboard">
            <Head title="Admin Dashboard" />Pair

            {/* Stats Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {statCards.map((card) => (
                    <Link key={card.label} href={card.href} className={`relative overflow-hidden rounded-2xl border ${card.border} bg-gradient-to-br ${card.color} p-5 transition-all duration-300 hover:scale-[1.02] group`}>
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-xs font-semibold text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 uppercase tracking-wider">{card.label}</p>
                                <p className={`text-3xl font-bold font-['Outfit'] mt-1 ${card.text}`}>{card.value}</p>
                            </div>
                            <div className={`p-2.5 rounded-xl ${card.text} bg-white/40 dark:bg-slate-900/40 border ${card.border}`}>
                                <card.icon className="w-5 h-5" />
                            </div>
                        </div>
                        <div className="mt-3 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-700 dark:text-slate-300 transition-colors">
                            Lihat detail <ArrowRight className="w-3 h-3" />
                        </div>
                    </Link>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Quick Actions */}
                <div className="card p-5 lg:col-span-1">
                    <h3 className="text-sm font-bold font-['Outfit'] text-slate-900 dark:text-slate-900 dark:text-white mb-4">Quick Actions</h3>
                    <div className="space-y-3">
                        <Link href="/admin/crud/member" className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-border bg-slate-50/50 dark:bg-slate-50/50 dark:bg-slate-800/30 p-3 text-sm text-muted-foreground dark:text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-border hover:bg-slate-100 dark:hover:bg-muted/60 transition-all">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-400"><Users className="w-4 h-4" /></div>
                            <span className="flex-1">Tambah Anggota Baru</span>
                            <Plus className="w-4 h-4 text-slate-500 dark:text-slate-500 dark:text-slate-400" />
                        </Link>
                        <Link href="/admin/crud/blog" className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-border bg-slate-50/50 dark:bg-slate-50/50 dark:bg-slate-800/30 p-3 text-sm text-muted-foreground dark:text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-border hover:bg-slate-100 dark:hover:bg-muted/60 transition-all">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400"><BookOpen className="w-4 h-4" /></div>
                            <span className="flex-1">Tulis Artikel Baru</span>
                            <Plus className="w-4 h-4 text-slate-500 dark:text-slate-500 dark:text-slate-400" />
                        </Link>
                        <Link href="/admin/crud/song" className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-border bg-slate-50/50 dark:bg-slate-50/50 dark:bg-slate-800/30 p-3 text-sm text-muted-foreground dark:text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-border hover:bg-slate-100 dark:hover:bg-muted/60 transition-all">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400"><Music className="w-4 h-4" /></div>
                            <span className="flex-1">Tambah Lagu Baru</span>
                            <Plus className="w-4 h-4 text-slate-500 dark:text-slate-500 dark:text-slate-400" />
                        </Link>
                        <Link href="/admin/crud/jadwal" className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-border bg-slate-50/50 dark:bg-slate-50/50 dark:bg-slate-800/30 p-3 text-sm text-muted-foreground dark:text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-border hover:bg-slate-100 dark:hover:bg-muted/60 transition-all">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"><Calendar className="w-4 h-4" /></div>
                            <span className="flex-1">Buat Jadwal Baru</span>
                            <Plus className="w-4 h-4 text-slate-500 dark:text-slate-500 dark:text-slate-400" />
                        </Link>
                    </div>
                </div>

                {/* Upcoming Schedules */}
                <div className="card p-5 lg:col-span-2">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-bold font-['Outfit'] text-slate-900 dark:text-slate-900 dark:text-white">Jadwal Terdekat</h3>
                        <Link href="/admin/crud/jadwal" className="text-xs text-blue-600 dark:text-primary hover:underline transition-colors font-semibold">Lihat Semua</Link>
                    </div>
                    {upcomingSchedules.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 text-slate-500 dark:text-slate-500 dark:text-slate-400">
                            <Calendar className="w-10 h-10 mb-3 text-slate-500 dark:text-slate-400 dark:text-slate-700" />
                            <p className="text-sm">Belum ada jadwal pelayanan.</p>
                            <Link href="/admin/crud/jadwal" className="mt-3 text-xs text-blue-600 dark:text-primary hover:underline font-semibold">Buat Jadwal Baru</Link>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {upcomingSchedules.map((schedule) => (
                                <div key={schedule.id} className="flex items-start gap-4 rounded-xl border border-slate-200 dark:border-border bg-slate-50/50 dark:bg-slate-50/50 dark:bg-slate-800/20 p-4 hover:border-slate-300 dark:hover:border-border transition-all">
                                    <div className="flex flex-col items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-border min-w-[48px] py-1.5 px-2">
                                        <span className="text-[10px] font-bold text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 uppercase">
                                            {schedule.event_date ? new Date(schedule.event_date + 'T00:00:00').toLocaleDateString('id-ID', { month: 'short' }) : ''}
                                        </span>
                                        <span className="text-lg font-bold font-['Outfit'] text-slate-900 dark:text-slate-900 dark:text-white leading-tight">
                                            {schedule.event_date ? new Date(schedule.event_date + 'T00:00:00').getDate() : '-'}
                                        </span>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="font-semibold text-sm text-slate-900 dark:text-slate-900 dark:text-white truncate">{schedule.title}</span>
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${statusStyles[schedule.status] || statusStyles.scheduled}`}>
                                                {statusLabels[schedule.status] || 'Dijadwalkan'}
                                            </span>
                                        </div>
                                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400">
                                            {schedule.location && (
                                                <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{schedule.location}</span>
                                            )}
                                            {schedule.mc && (
                                                <span className="flex items-center gap-1"><User className="w-3 h-3" />MC: {schedule.mc}</span>
                                            )}
                                            {schedule.pf && (
                                                <span className="flex items-center gap-1"><User className="w-3 h-3" />PF: {schedule.pf}</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Full Organization Structure */}
            {orgStructure && (
                <div className="mt-8 card p-6 bg-slate-50/50 dark:bg-slate-50/50 dark:bg-slate-900/50">
                    <div className="text-center mb-10">
                        <h3 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-900 dark:text-white font-['Outfit']">Struktur Kepengurusan BPH</h3>
                        <p className="text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 text-sm mt-2">Gambaran struktur inti organisasi</p>
                    </div>

                    <div className="flex flex-col items-center space-y-10 relative pb-4">
                        {/* Level 1: Ketua */}
                        {orgStructure.leader?.length > 0 && (
                            <div className="flex flex-wrap justify-center gap-6">
                                {orgStructure.leader.map(m => <OrgCard key={m.id} member={m} borderColor="border-indigo-500" badgeColor="bg-indigo-50 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300" />)}
                            </div>
                        )}

                        {/* Level 2: Wakil Ketua */}
                        {orgStructure.vice_leader?.length > 0 && (
                            <div className="flex flex-wrap justify-center gap-6">
                                {orgStructure.vice_leader.map(m => <OrgCard key={m.id} member={m} borderColor="border-violet-500" badgeColor="bg-violet-50 dark:bg-violet-900/50 text-violet-700 dark:text-violet-300" />)}
                            </div>
                        )}

                        {/* Level 3: Sekretaris & Bendahara */}
                        {(orgStructure.secretary?.length > 0 || orgStructure.treasurer?.length > 0) && (
                            <div className="flex flex-wrap justify-center gap-10 md:gap-20 w-full max-w-4xl">
                                {orgStructure.secretary?.length > 0 && (
                                    <div className="flex flex-col items-center">
                                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-450 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 mb-4">Sekretaris</h4>
                                        <div className="flex flex-wrap justify-center gap-4">
                                            {orgStructure.secretary.map(m => <OrgCard key={m.id} member={m} borderColor="border-emerald-500" badgeColor="bg-emerald-50 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300" />)}
                                        </div>
                                    </div>
                                )}
                                {orgStructure.treasurer?.length > 0 && (
                                    <div className="flex flex-col items-center">
                                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-450 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 mb-4">Bendahara</h4>
                                        <div className="flex flex-wrap justify-center gap-4">
                                            {orgStructure.treasurer.map(m => <OrgCard key={m.id} member={m} borderColor="border-amber-500" badgeColor="bg-amber-50 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300" />)}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Level 4: Sie Persekutuan dll */}
                        {orgStructure.departments?.length > 0 && (
                            <div className="w-full max-w-5xl pt-10 mt-6 border-t border-slate-200 dark:border-border border-dashed">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-450 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 mb-6 text-center">Seksi-Seksi</h4>
                                <div className="flex flex-wrap justify-center gap-6">
                                    {orgStructure.departments.map(m => <OrgCard key={m.id} member={m} borderColor="border-sky-500" badgeColor="bg-sky-50 dark:bg-sky-900/50 text-sky-700 dark:text-sky-300" />)}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Daftar Anggota Table */}
                    {orgStructure.others?.length > 0 && (
                        <div className="mt-16 max-w-4xl mx-auto border-t border-slate-200 dark:border-border pt-10">
                            <div className="text-center mb-8">
                                <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-900 dark:text-white font-['Outfit']">Daftar Anggota</h3>
                                <p className="text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 text-sm mt-2">Seluruh anggota persekutuan BOLU</p>
                            </div>
                            
                            <div className="bg-white dark:bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-border overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <thead className="bg-slate-50 dark:bg-slate-100 dark:bg-slate-800/50 text-muted-foreground dark:text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-border">
                                            <tr>
                                                <th className="px-6 py-4 w-16 text-center">#</th>
                                                <th className="px-6 py-4">Nama Anggota</th>
                                                <th className="px-6 py-4 text-right">Peran / Role</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-200 dark:divide-border/50">
                                            {orgStructure.others.map((member, index) => (
                                                <tr key={member.id} className="hover:bg-slate-50 dark:hover:bg-slate-50/50 dark:bg-slate-800/30 transition-colors">
                                                    <td className="px-6 py-4 text-center text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 font-medium">{index + 1}</td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-3">
                                                            <div className="h-8 w-8 rounded-full bg-slate-100 dark:bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0 overflow-hidden border border-slate-200 dark:border-border">
                                                                {member.photo ? (
                                                                    <img src={member.photo.startsWith('http') ? member.photo : `/storage/${member.photo}`} alt={member.name} className="h-full w-full object-cover" />
                                                                ) : (
                                                                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">{getInitials(member.name)}</span>
                                                                )}
                                                            </div>
                                                            <span className="font-medium text-slate-800 dark:text-slate-800 dark:text-slate-200">{member.name}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 text-right text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400">
                                                        <span className="inline-flex px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-border text-xs font-medium">
                                                            {member.role || 'Anggota'}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </DeveloperLayout>
    );
}
