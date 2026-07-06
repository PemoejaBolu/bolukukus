import DeveloperLayout from '@/Layouts/DeveloperLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { useState, useRef, useEffect } from 'react';
import { Sparkles, EyeOff, Upload } from 'lucide-react';
import AiSmartFiller from '@/Components/AiSmartFiller';
import ImportCsvModal from '@/Components/ImportCsvModal';
import OcrModal from '@/Components/OcrModal';

export default function Jadwals({ jadwals, filters, fieldConfigs = [], membersList = [], only_trash_count = 0 }) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');
    const [tab, setTab] = useState(filters.tab || 'all');

    const [isOpen, setIsOpen] = useState(false);
    const [editingJadwal, setEditingJadwal] = useState(null);
    const [showAI, setShowAI] = useState(false);
    const [showImport, setShowImport] = useState(false);
    const [showOcr, setShowOcr] = useState(false);
    const fileInputRef = useRef(null);

    const [calendarDate, setCalendarDate] = useState(new Date());
    const [selectedDay, setSelectedDay] = useState(null);

    const getDaysInMonth = (date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const firstDay = new Date(year, month, 1).getDay();
        const totalDays = new Date(year, month + 1, 0).getDate();

        const days = [];
        for (let i = 0; i < firstDay; i++) {
            days.push(null);
        }
        for (let d = 1; d <= totalDays; d++) {
            days.push(new Date(year, month, d));
        }
        return days;
    };

    const getEventsForDate = (date) => {
        if (!date) return [];
        return jadwals.filter(j => {
            if (j.deleted_at) return false;
            const eventDate = new Date(j.event_date);
            return eventDate.getDate() === date.getDate() &&
                   eventDate.getMonth() === date.getMonth() &&
                   eventDate.getFullYear() === date.getFullYear();
        });
    };

    const [suggestions, setSuggestions] = useState({ field: '', list: [] });
    const autocompleteRef = useRef(null);

    useEffect(() => {
        function handleClickOutside(event) {
            if (autocompleteRef.current && !autocompleteRef.current.contains(event.target)) {
                setSuggestions({ field: '', list: [] });
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const getInitialFormState = () => {
        const state = {};
        fieldConfigs.forEach(field => {
            if (field.field_type === 'boolean') {
                state[field.field_name] = field.default_value === '1' || field.default_value === 'true' || field.default_value === true;
            } else {
                state[field.field_name] = field.default_value || '';
            }
        });
        return state;
    };

    const { data, setData, errors, reset, processing } = useForm(getInitialFormState());

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        updateFilters({ search, status, tab });
    };

    const updateFilters = (newFilters) => {
        router.get(route('crud.index', 'jadwal'), newFilters, {
            preserveState: true,
            replace: true,
        });
    };

    const handleTabChange = (newTab) => {
        setTab(newTab);
        updateFilters({ search, status, tab: newTab });
    };

    const handleFilterChange = (value) => {
        setStatus(value);
        updateFilters({ search, status: value, tab });
    };

    const openCreateModal = (presetDate = null) => {
        reset();
        const newState = getInitialFormState();
        if (presetDate) newState.event_date = presetDate;
        setData(newState);
        setEditingJadwal(null);
        setIsOpen(true);
    };

    const openCreateModalWithOcr = (extractedText) => {
        reset();
        const newState = getInitialFormState();
        const longTextField = fieldConfigs.find(f => f.field_type === 'long_text');
        if (longTextField) {
            newState[longTextField.field_name] = extractedText;
        } else {
            const firstTextField = fieldConfigs.find(f => f.field_type === 'short_text');
            if (firstTextField) newState[firstTextField.field_name] = extractedText.substring(0, 255);
        }
        setData(newState);
        setEditingJadwal(null);
        setIsOpen(true);
    };

    const openEditModal = (jadwal) => {
        setEditingJadwal(jadwal);

        const editState = {};
        fieldConfigs.forEach(field => {
            const val = jadwal[field.field_name] !== undefined
                ? jadwal[field.field_name]
                : (jadwal.custom_fields && jadwal.custom_fields[field.field_name]);

            if (field.field_type === 'boolean') {
                editState[field.field_name] = !!val;
            } else {
                editState[field.field_name] = val !== null && val !== undefined ? val : '';
            }
        });

        setData(editState);
        setIsOpen(true);
    };

    const closeModal = () => {
        setIsOpen(false);
        setEditingJadwal(null);
        setSuggestions({ field: '', list: [] });
        reset();
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const formData = new FormData();
        fieldConfigs.forEach(field => {
            if (field.field_type === 'image') {
                if (data[field.field_name] instanceof File) {
                    formData.append(field.field_name, data[field.field_name]);
                }
            } else if (field.field_type === 'boolean') {
                formData.append(field.field_name, data[field.field_name] ? '1' : '0');
            } else {
                formData.append(field.field_name, data[field.field_name] || '');
            }
        });

        if (editingJadwal) {
            formData.append('_method', 'PATCH');
            router.post(route('crud.update', ['jadwal', editingJadwal.id]), formData, {
                onSuccess: () => {
                    // Do not close modal
                },
            });
        } else {
            router.post(route('crud.store', 'jadwal'), formData, {
                onSuccess: () => {
                    // Do not close modal
                    reset();
                },
            });
        }
    };

    const handleDelete = (jadwal) => {
        if (confirm(`Pindahkan jadwal "${jadwal.title}" ke tempat sampah?`)) {
            router.delete(route('crud.destroy', ['jadwal', jadwal.id]));
        }
    };

    const handleRestore = (id, title) => {
        if (confirm(`Pulihkan jadwal "${title}"?`)) {
            router.post(route('crud.restore', ['jadwal', id]));
        }
    };

    const handleForceDelete = (id, title) => {
        if (confirm(`HAPUS PERMANEN jadwal "${title}"? Tindakan ini tidak dapat dibatalkan.`)) {
            router.delete(route('crud.force-delete', ['jadwal', id]));
        }
    };

    const handleNameInput = (fieldName, val) => {
        setData(fieldName, val);

        if (!val || val.trim().length < 1) {
            setSuggestions({ field: '', list: [] });
            return;
        }

        const filtered = membersList.filter(m =>
            m.name.toLowerCase().includes(val.toLowerCase())
        ).slice(0, 5);

        setSuggestions({
            field: fieldName,
            list: filtered
        });
    };

    const selectSuggestion = (fieldName, member) => {
        setData(prev => {
            const next = { ...prev };
            next[fieldName] = member.name;

            const phoneField = fieldName + '_phone';
            if (member.phone) {
                next[phoneField] = member.phone;
            }
            return next;
        });

        setSuggestions({ field: '', list: [] });
    };

    const renderCellValue = (item, field) => {
        const val = item[field.field_name] !== undefined
            ? item[field.field_name]
            : (item.custom_fields && item.custom_fields[field.field_name]);

        if (val === null || val === undefined || val === '') return <span className="text-muted-foreground">-</span>;

        if (field.field_type === 'boolean') {
            return (
                <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${val ? 'text-emerald-400' : 'text-slate-500 dark:text-slate-500 dark:text-slate-400'}`}>
                    <span className={`w-2 h-2 rounded-full ${val ? 'bg-emerald-400' : 'bg-slate-500'}`} />
                    {val ? 'Ya' : 'Tidak'}
                </span>
            );
        }

        if (field.field_type === 'image') {
            return typeof val === 'string' && val ? (
                <div className="w-10 h-10 rounded-lg overflow-hidden border border-border">
                    <img src={'/storage/' + val} className="object-cover w-full h-full" alt="" />
                </div>
            ) : <span className="text-muted-foreground">-</span>;
        }

        if (field.field_type === 'select') {
            const colorMap = {
                'scheduled': 'bg-blue-500/10 text-primary border border-primary/20',
                'completed': 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
                'cancelled': 'bg-red-500/10 text-red-400 border border-red-500/20',
            };
            return (
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${colorMap[val] || 'badge badge-blue'}`}>
                    {String(val)}
                </span>
            );
        }

        if (field.field_type === 'long_text') {
            return <span className="text-slate-500 dark:text-slate-400 text-xs line-clamp-2 max-w-[200px]">{String(val)}</span>;
        }

        if (field.field_type === 'date') {
            return <span className="text-slate-700 dark:text-slate-300 text-xs">{new Date(val).toLocaleDateString('id-ID')}</span>;
        }

        if (field.field_type === 'datetime') {
            return <span className="text-slate-700 dark:text-slate-300 text-xs">{new Date(val).toLocaleString('id-ID')}</span>;
        }

        return <span className={`text-slate-700 dark:text-slate-300 ${field.field_name === 'event_date' || field.field_name === 'tanggal' ? 'text-primary text-xs' : ''}`}>{String(val)}</span>;
    };

    return (
        <DeveloperLayout header="Schedules Management">
            <Head title="Manage Schedules" />

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                <div>
                    <h2 className="text-xl font-bold font-['Outfit'] text-slate-900 dark:text-white">Jadwal Acara & Kegiatan</h2>
                    <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm">Database ibadah, latihan pemusik, doa, dan pelayanan.</p>
                </div>
                {tab !== 'trash' && (
                    <div className="flex gap-2">
                        <button onClick={() => setShowOcr(true)} className="btn-secondary flex items-center gap-2">
                            <Sparkles className="w-5 h-5 text-primary" />
                            OCR Image
                        </button>
                        <button onClick={() => setShowImport(true)} className="btn-secondary flex items-center gap-2">
                            <Upload className="w-5 h-5" />
                            Import Excel/CSV
                        </button>
                        <button onClick={openCreateModal} className="btn-primary flex items-center gap-2">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Add Schedule
                        </button>
                    </div>
                )}
            </div>

            <div className="flex border-b border-border mb-6">
                <button onClick={() => handleTabChange('all')} className={`px-4 py-2.5 font-['Outfit'] font-semibold text-sm border-b-2 transition-all ${tab === 'all' ? 'border-primary text-primary' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:text-slate-200'}`}>
                    Active Schedules
                </button>
                <button onClick={() => handleTabChange('calendar')} className={`px-4 py-2.5 font-['Outfit'] font-semibold text-sm border-b-2 transition-all ${tab === 'calendar' ? 'border-primary text-primary' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:text-slate-200'}`}>
                    Calendar View
                </button>
                <button onClick={() => handleTabChange('trash')} className={`px-4 py-2.5 font-['Outfit'] font-semibold text-sm border-b-2 transition-all flex items-center gap-2 ${tab === 'trash' ? 'border-primary text-primary' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:text-slate-200'}`}>
                    Trash Bin
                    <span className="bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs px-1.5 py-0.5 rounded-full">
                        {only_trash_count}
                    </span>
                </button>
            </div>

            {tab !== 'calendar' ? (
                <>
                    <div className="bg-white dark:bg-slate-900 border border-border rounded-2xl p-4 sm:p-6 mb-6">
                        <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-4">
                            <div className="flex-1 relative">
                                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-slate-500 dark:text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                                <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama acara, lokasi, atau keterangan..." className="w-full pl-9 pr-4 py-2.5 bg-slate-100 dark:bg-slate-800 border border-border rounded-xl text-slate-900 dark:text-white placeholder-slate-500 text-sm focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-blue-500/30 transition-all" />
                            </div>
                            {tab !== 'trash' && (
                                <select value={status} onChange={(e) => handleFilterChange(e.target.value)} className="bg-slate-100 dark:bg-slate-800 border border-border rounded-xl px-4 py-2.5 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-primary/50">
                                    <option value="">Semua Status</option>
                                    <option value="scheduled">Dijadwalkan</option>
                                    <option value="cancelled">Dibatalkan</option>
                                    <option value="completed">Selesai</option>
                                </select>
                            )}
                            <button type="submit" className="px-5 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl text-sm font-medium hover:bg-muted transition-colors border border-border">
                                Apply Filters
                            </button>
                        </form>
                    </div>

                    <div className="bg-white dark:bg-slate-900 border border-border rounded-2xl overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-border text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-50/50 dark:bg-slate-900/50 font-['Outfit']">
                                        {fieldConfigs.filter(f => f.field_type !== 'image' || f.field_name === 'thumbnail').map(f => (
                                            <th key={f.field_name} className="p-4 px-3 whitespace-nowrap">{f.label}</th>
                                        ))}
                                        <th className="p-4 px-3 text-right whitespace-nowrap">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/60 text-sm">
                                    {jadwals.length === 0 ? (
                                        <tr><td colSpan={fieldConfigs.length + 1} className="p-8 text-center text-slate-500 dark:text-slate-500 dark:text-slate-400">Tidak ada data jadwal ditemukan.</td></tr>
                                    ) : (
                                        jadwals.map((jadwal) => (
                                            <tr key={jadwal.id} className="hover:bg-muted/10 transition-colors">
                                                {fieldConfigs.filter(f => f.field_type !== 'image' || f.field_name === 'thumbnail').map(f => (
                                                    <td key={f.field_name} className="p-4 px-3 whitespace-nowrap">
                                                        {renderCellValue(jadwal, f)}
                                                        {f.field_type === 'image' && jadwal.deleted_at && (
                                                            <span className="text-[10px] text-red-400 bg-red-950/30 border border-red-900/30 px-1.5 py-0.5 rounded-full mt-0.5 inline-block">Deleted {new Date(jadwal.deleted_at).toLocaleDateString('id-ID')}</span>
                                                        )}
                                                    </td>
                                                ))}
                                                <td className="p-4 px-3 text-right whitespace-nowrap">
                                                    {tab === 'trash' ? (
                                                        <div className="flex justify-end gap-2">
                                                            <button onClick={() => handleRestore(jadwal.id, jadwal.title)} className="text-xs px-3 py-1.5 bg-emerald-950/20 text-emerald-400 hover:bg-emerald-950/40 border border-emerald-900/30 rounded-lg transition-all">
                                                                Restore
                                                            </button>
                                                            <button onClick={() => handleForceDelete(jadwal.id, jadwal.title)} className="text-xs px-3 py-1.5 bg-red-950/20 text-red-400 hover:bg-red-950/40 border border-red-900/30 rounded-lg transition-all">
                                                                Delete Permanently
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <div className="flex justify-end gap-2">
                                                            <button onClick={() => openEditModal(jadwal)} className="p-1.5 hover:bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-foreground rounded-lg transition-colors" title="Edit">
                                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                                                </svg>
                                                            </button>
                                                            <button onClick={() => handleDelete(jadwal)} className="p-1.5 hover:bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-red-400 rounded-lg transition-colors" title="Move to Trash">
                                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                                </svg>
                                                            </button>
                                                        </div>
                                                    )}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-border rounded-2xl p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-bold font-['Outfit'] text-slate-900 dark:text-white">
                                {calendarDate.toLocaleString('id-ID', { month: 'long', year: 'numeric' })}
                            </h3>
                            <div className="flex gap-2">
                                <button onClick={() => setCalendarDate(new Date(calendarDate.getFullYear(), calendarDate.getMonth() - 1, 1))} className="p-2 hover:bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-foreground rounded-lg transition-colors border border-border">◀</button>
                                <button onClick={() => setCalendarDate(new Date())} className="px-3 py-2 hover:bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-foreground text-xs font-semibold rounded-lg transition-colors border border-border">Hari Ini</button>
                                <button onClick={() => setCalendarDate(new Date(calendarDate.getFullYear(), calendarDate.getMonth() + 1, 1))} className="p-2 hover:bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-foreground rounded-lg transition-colors border border-border">▶</button>
                            </div>
                        </div>

                        <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold text-slate-500 dark:text-slate-500 dark:text-slate-400 mb-2">
                            {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map(day => (
                                <div key={day} className="py-2">{day}</div>
                            ))}
                        </div>

                        <div className="grid grid-cols-7 gap-2">
                            {getDaysInMonth(calendarDate).map((day, idx) => {
                                if (!day) return <div key={`empty-${idx}`} className="bg-transparent aspect-square" />;

                                const dateEvents = getEventsForDate(day);
                                const isSelected = selectedDay &&
                                    day.getDate() === selectedDay.getDate() &&
                                    day.getMonth() === selectedDay.getMonth() &&
                                    day.getFullYear() === selectedDay.getFullYear();

                                const isToday = (() => {
                                    const today = new Date();
                                    return day.getDate() === today.getDate() &&
                                           day.getMonth() === today.getMonth() &&
                                           day.getFullYear() === today.getFullYear();
                                })();

                                return (
                                    <button key={day.toISOString()} onClick={() => setSelectedDay(day)}
                                        className={`aspect-square p-2 rounded-xl flex flex-col justify-between border transition-all text-left group hover:scale-[1.03] ${
                                            isSelected
                                                ? 'bg-blue-600 border-primary text-slate-900 dark:text-white shadow-lg shadow-blue-600/10'
                                                : isToday
                                                    ? 'bg-slate-800/40 border-primary/50 text-primary'
                                                    : 'bg-slate-950/20 border-slate-850 text-slate-600 dark:text-slate-400 hover:border-border hover:bg-slate-50/50 dark:bg-slate-800/30'
                                        }`}
                                    >
                                        <span className="text-xs font-bold font-['Outfit']">{day.getDate()}</span>
                                        <div className="flex gap-1 items-center justify-end w-full">
                                            {dateEvents.map((evt, eIdx) => (
                                                <span key={evt.id || eIdx} className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-blue-400'}`} />
                                            ))}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 border border-border rounded-2xl p-6 flex flex-col justify-between">
                        <div>
                            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-850">
                                <h4 className="text-sm font-bold text-slate-900 dark:text-white font-['Outfit']">
                                    {selectedDay
                                        ? selectedDay.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
                                        : 'Pilih Tanggal'}
                                </h4>
                            </div>
                            <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                                {selectedDay ? (
                                    getEventsForDate(selectedDay).length === 0 ? (
                                        <div className="text-center py-12 text-slate-500 dark:text-slate-500 dark:text-slate-400 text-xs">Tidak ada jadwal pelayanan untuk tanggal ini.</div>
                                    ) : (
                                        getEventsForDate(selectedDay).map(evt => (
                                            <div key={evt.id} className="p-3 bg-slate-950/30 border border-slate-850 rounded-xl space-y-2">
                                                <div className="flex justify-between items-start">
                                                    <div className="font-semibold text-sm text-slate-900 dark:text-white">{evt.title}</div>
                                                    <button onClick={() => openEditModal(evt)} className="text-[10px] text-primary hover:text-blue-300 font-semibold">Edit</button>
                                                </div>
                                                <div className="text-[11px] text-slate-450">📍 {evt.location || '-'}</div>
                                                <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-850/60">
                                                    <div>MC: <span className="text-slate-900 dark:text-white font-medium">{evt.mc || '-'}</span></div>
                                                    <div>PF: <span className="text-slate-900 dark:text-white font-medium">{evt.pf || '-'}</span></div>
                                                </div>
                                            </div>
                                        ))
                                    )
                                ) : (
                                    <div className="text-center py-12 text-slate-500 dark:text-slate-500 dark:text-slate-400 text-xs">Pilih tanggal pada kalender untuk melihat detail pelayanan.</div>
                                )}
                            </div>
                        </div>
                        {selectedDay && (
                            <div className="pt-4 border-t border-slate-850">
                                <button onClick={() => {
                                    reset();
                                    const year = selectedDay.getFullYear();
                                    const month = String(selectedDay.getMonth() + 1).padStart(2, '0');
                                    const dayStr = String(selectedDay.getDate()).padStart(2, '0');
                                    setData('event_date', `${year}-${month}-${dayStr}T09:00`);
                                    setEditingJadwal(null);
                                    setIsOpen(true);
                                }} className="w-full btn-primary py-2.5 flex items-center justify-center gap-2 text-xs">
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                    </svg>
                                    Tambah Jadwal
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={closeModal} />
                    <div className="relative w-full max-w-4xl bg-white dark:bg-slate-900 border border-border rounded-2xl overflow-hidden shadow-2xl p-6 animate-fade-in-up">
                        <h3 className="text-lg font-bold font-['Outfit'] text-slate-900 dark:text-white mb-6 border-b border-border pb-3">
                            {editingJadwal ? 'Edit Data Jadwal' : 'Tambah Jadwal Baru'}
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <form onSubmit={handleSubmit} className="space-y-4 max-h-[75vh] overflow-y-auto pr-2">
                            {fieldConfigs.map((field) => {
                                const isSideBySideFirst = ['location', 'mc', 'pf'].includes(field.field_name);
                                const isSideBySideSecond = ['location_phone', 'mc_phone', 'pf_phone'].includes(field.field_name);

                                if (isSideBySideSecond) return null;

                                const renderInputField = (f) => {
                                    if (f.field_type === 'select') {
                                        return (
                                            <select value={data[f.field_name] || ''} onChange={(e) => setData(f.field_name, e.target.value)} className="w-full px-4 py-2.5 bg-slate-100 dark:bg-slate-800 border border-border rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:border-primary/50">
                                                <option value="">{f.placeholder || `Pilih ${f.label}...`}</option>
                                                {(f.select_options || []).map((opt, oIdx) => <option key={oIdx} value={opt}>{opt}</option>)}
                                            </select>
                                        );
                                    }
                                    if (f.field_type === 'long_text') {
                                        return (
                                            <textarea required={!!f.is_required} placeholder={f.placeholder} value={data[f.field_name] || ''} onChange={(e) => setData(f.field_name, e.target.value)} className="w-full px-4 py-2.5 bg-slate-100 dark:bg-slate-800 border border-border rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:border-primary/50 min-h-[80px]" />
                                        );
                                    }
                                    const typeMapping = { number: 'number', email: 'email', date: 'date', datetime: 'datetime-local' };
                                    const inputType = typeMapping[f.field_type] || 'text';
                                    const hasAutocomplete = ['location', 'mc', 'pf'].includes(f.field_name);

                                    return (
                                        <div className="relative">
                                            <input type={inputType} required={!!f.is_required} placeholder={f.placeholder}
                                                value={data[f.field_name] || ''}
                                                onChange={(e) => {
                                                    if (hasAutocomplete) {
                                                        handleNameInput(f.field_name, e.target.value);
                                                    } else {
                                                        setData(f.field_name, e.target.value);
                                                    }
                                                }}
                                                className="w-full px-4 py-2.5 bg-slate-100 dark:bg-slate-800 border border-border rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:border-primary/50"
                                            />
                                            {hasAutocomplete && suggestions.field === f.field_name && suggestions.list.length > 0 && (
                                                <div ref={autocompleteRef} className="absolute z-50 w-full mt-1 bg-slate-100 dark:bg-slate-800 border border-border rounded-xl shadow-xl overflow-hidden divide-y divide-slate-750">
                                                    {suggestions.list.map((m) => (
                                                        <div key={m.id} onClick={() => selectSuggestion(f.field_name, m)} className="px-4 py-2 hover:bg-blue-600 hover:text-foreground cursor-pointer text-slate-800 dark:text-slate-200 text-sm flex justify-between items-center transition-colors">
                                                            <span className="font-semibold">{m.name}</span>
                                                            {m.phone && <span className="text-xs text-slate-500 dark:text-slate-400 hover:text-foreground/80 font-mono">{m.phone}</span>}
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    );
                                };

                                if (isSideBySideFirst) {
                                    const phoneFieldConfig = fieldConfigs.find(c => c.field_name === field.field_name + '_phone');
                                    return (
                                        <div key={field.field_name} className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">{field.label}</label>
                                                {renderInputField(field)}
                                                {errors[field.field_name] && <div className="text-xs text-red-400 mt-1">{errors[field.field_name]}</div>}
                                            </div>
                                            {phoneFieldConfig && (
                                                <div>
                                                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">{phoneFieldConfig.label}</label>
                                                    {renderInputField(phoneFieldConfig)}
                                                    {errors[phoneFieldConfig.field_name] && <div className="text-xs text-red-400 mt-1">{errors[phoneFieldConfig.field_name]}</div>}
                                                </div>
                                            )}
                                        </div>
                                    );
                                }

                                return (
                                    <div key={field.field_name}>
                                        <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">{field.label}</label>
                                        {renderInputField(field)}
                                        {errors[field.field_name] && <div className="text-xs text-red-400 mt-1">{errors[field.field_name]}</div>}
                                    </div>
                                );
                            })}
                            <div className="flex justify-end gap-3 pt-4 border-t border-border mt-6">
                                <button type="button" onClick={closeModal} className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-foreground rounded-xl text-sm transition-colors">Batal</button>
                                <button type="submit" disabled={processing} className="btn-primary">{processing ? 'Menyimpan...' : 'Simpan'}</button>
                            </div>
                        </form>
                        <div className="max-h-[75vh] overflow-y-auto pr-2">
                            <button
                                type="button"
                                onClick={() => setShowAI(!showAI)}
                                className="w-full flex items-center gap-3 rounded-xl border border-slate-700/60 bg-slate-800/30 p-3 text-left text-sm text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 transition-all mb-3"
                            >
                                <Sparkles className="h-4 w-4 text-blue-400" />
                                <span className="font-medium">Isi Cerdas dengan AI</span>
                                <EyeOff className="h-3.5 w-3.5 ml-auto text-slate-600" />
                            </button>
                            {showAI && (
                                <AiSmartFiller
                                    modelClass="Jadwal"
                                    fieldConfigs={fieldConfigs}
                                    onDataExtracted={(extracted) => { Object.entries(extracted).forEach(([key, val]) => { setData(key, val); }); }}
                                />
                            )}
                        </div>
                        </div>
                     </div>
                 </div>
             )}
            {showImport && (
                <ImportCsvModal
                    model="jadwal"
                    modelClass="Jadwal"
                    fieldConfigs={fieldConfigs}
                    onClose={() => setShowImport(false)}
                    onSuccess={() => router.reload({ only: ['jadwals'] })}
                />
            )}
            {showOcr && (
                <OcrModal
                    model="jadwal"
                    onClose={() => setShowOcr(false)}
                    onSuccess={openCreateModalWithOcr}
                />
            )}
        </DeveloperLayout>
    );
}