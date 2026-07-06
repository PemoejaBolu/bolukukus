import DeveloperLayout from '@/Layouts/DeveloperLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { useState, useRef } from 'react';
import { Sparkles, EyeOff, Upload } from 'lucide-react';
import AiSmartFiller from '@/Components/AiSmartFiller';
import ImportCsvModal from '@/Components/ImportCsvModal';
import OcrModal from '@/Components/OcrModal';

export default function Songs({ songs, filters, fieldConfigs = [], startIndex = 1, only_trash_count = 0 }) {
    const [search, setSearch] = useState(filters.search || '');
    const [key, setKey] = useState(filters.key || '');
    const [tab, setTab] = useState(filters.tab || 'all');

    const [isOpen, setIsOpen] = useState(false);
    const [editingSong, setEditingSong] = useState(null);
    const [showAI, setShowAI] = useState(false);
    const [showImport, setShowImport] = useState(false);
    const [showOcr, setShowOcr] = useState(false);
    const fileInputRef = useRef(null);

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
        updateFilters({ search, key, tab });
    };

    const updateFilters = (newFilters) => {
        router.get(route('crud.index', 'song'), newFilters, {
            preserveState: true,
            replace: true,
        });
    };

    const handleTabChange = (newTab) => {
        setTab(newTab);
        updateFilters({ search, key, tab: newTab });
    };

    const handleFilterChange = (value) => {
        setKey(value);
        updateFilters({ search, key: value, tab });
    };

    const openCreateModal = () => {
        reset();
        setEditingSong(null);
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
        setEditingSong(null);
        setIsOpen(true);
    };

    const openEditModal = (song) => {
        setEditingSong(song);

        const editState = {};
        fieldConfigs.forEach(field => {
            const val = song[field.field_name] !== undefined
                ? song[field.field_name]
                : (song.custom_fields && song.custom_fields[field.field_name]);

            if (field.field_type === 'boolean') {
                editState[field.field_name] = !!val;
            } else if (field.field_type === 'image') {
                editState[field.field_name] = null;
                editState['_current_' + field.field_name] = song[field.field_name];
            } else {
                editState[field.field_name] = val !== null && val !== undefined ? val : '';
            }
        });

        setData(editState);
        setIsOpen(true);
    };

    const closeModal = () => {
        setIsOpen(false);
        setEditingSong(null);
        reset();
        if (fileInputRef.current) fileInputRef.current.value = '';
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

        if (editingSong) {
            formData.append('_method', 'PATCH');
            router.post(route('crud.update', ['song', editingSong.id]), formData, {
                onSuccess: () => {
                    // Do not close modal
                },
            });
        } else {
            router.post(route('crud.store', 'song'), formData, {
                onSuccess: () => {
                    // Do not close modal
                    reset();
                },
            });
        }
    };

    const handleDelete = (song) => {
        if (confirm(`Pindahkan lagu "${song.title}" ke tempat sampah?`)) {
            router.delete(route('crud.destroy', ['song', song.id]));
        }
    };

    const handleRestore = (id, title) => {
        if (confirm(`Pulihkan lagu "${title}"?`)) {
            router.post(route('crud.restore', ['song', id]));
        }
    };

    const handleForceDelete = (id, title) => {
        if (confirm(`HAPUS PERMANEN "${title}"? Tindakan ini tidak dapat dibatalkan.`)) {
            router.delete(route('crud.force-delete', ['song', id]));
        }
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
            return <span className="badge badge-blue">{typeof val === 'string' ? val : String(val)}</span>;
        }

        if (field.field_type === 'long_text') {
            return <span className="text-slate-500 dark:text-slate-400 text-xs line-clamp-2 max-w-[200px]">{String(val).replace(/\[.*?\]/g, '').substring(0, 80)}</span>;
        }

        if (field.field_type === 'date') {
            return <span className="text-slate-700 dark:text-slate-300 text-xs">{new Date(val).toLocaleDateString('id-ID')}</span>;
        }

        if (field.field_type === 'datetime') {
            return <span className="text-slate-700 dark:text-slate-300 text-xs">{new Date(val).toLocaleString('id-ID')}</span>;
        }

        return <span className="text-slate-700 dark:text-slate-300">{String(val)}</span>;
    };

    return (
        <DeveloperLayout header="Songs Database">
            <Head title="Manage Songs" />

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                <div>
                    <h2 className="text-xl font-bold font-['Outfit'] text-slate-900 dark:text-white">Lagu Pujian & Chord</h2>
                    <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm">Kelola lirik lagu pujian lengkap dengan tag kord penunjuk transposisi.</p>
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
                            Add Song
                        </button>
                    </div>
                )}
            </div>

            <div className="flex border-b border-border mb-6">
                <button onClick={() => handleTabChange('all')} className={`px-4 py-2.5 font-['Outfit'] font-semibold text-sm border-b-2 transition-all ${tab === 'all' ? 'border-primary text-primary' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:text-slate-200'}`}>
                    All Songs
                </button>
                <button onClick={() => handleTabChange('trash')} className={`px-4 py-2.5 font-['Outfit'] font-semibold text-sm border-b-2 transition-all flex items-center gap-2 ${tab === 'trash' ? 'border-primary text-primary' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:text-slate-200'}`}>
                    Trash Bin
                    <span className="bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs px-1.5 py-0.5 rounded-full">
                        {only_trash_count}
                    </span>
                </button>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-border rounded-2xl p-4 sm:p-6 mb-6">
                <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-slate-500 dark:text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari judul, artis, lirik..." className="w-full pl-9 pr-4 py-2.5 bg-slate-100 dark:bg-slate-800 border border-border rounded-xl text-slate-900 dark:text-white placeholder-slate-500 text-sm focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-blue-500/30 transition-all" />
                    </div>
                    {tab !== 'trash' && (
                        <select value={key} onChange={(e) => handleFilterChange(e.target.value)} className="bg-slate-100 dark:bg-slate-800 border border-border rounded-xl px-4 py-2.5 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-primary/50">
                            <option value="">Semua Nada Dasar</option>
                            {['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'].map((k) => (
                                <option key={k} value={k}>{k}</option>
                            ))}
                        </select>
                    )}
                    <button type="submit" className="px-5 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl text-sm font-medium hover:bg-muted transition-colors border border-border">
                        Search
                    </button>
                </form>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-border rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-border text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-50/50 dark:bg-slate-900/50 font-['Outfit']">
                                <th className="p-4 px-3 w-12 text-center whitespace-nowrap">#</th>
                                {fieldConfigs.filter(f => f.field_type !== 'image' || f.field_name === 'thumbnail').map(f => (
                                    <th key={f.field_name} className="p-4 px-3 whitespace-nowrap">{f.label}</th>
                                ))}
                                <th className="p-4 px-3 text-right whitespace-nowrap">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/60 text-sm">
                            {songs.length === 0 ? (
                                <tr><td colSpan={fieldConfigs.length + 1} className="p-8 text-center text-slate-500 dark:text-slate-500 dark:text-slate-400">Tidak ada data lagu ditemukan.</td></tr>
                            ) : (
                                songs.map((song, idx) => (
                                    <tr key={song.id} className="hover:bg-muted/10 transition-colors">
                                        <td className="p-4 px-3 text-center text-slate-500 dark:text-slate-400">{startIndex + idx}</td>
                                        {fieldConfigs.filter(f => f.field_type !== 'image' || f.field_name === 'thumbnail').map(f => (
                                            <td key={f.field_name} className="p-4 px-3 whitespace-nowrap">
                                                {renderCellValue(song, f)}
                                                {f.field_type === 'image' && song.deleted_at && (
                                                    <span className="text-[10px] text-red-400 bg-red-950/30 border border-red-900/30 px-1.5 py-0.5 rounded-full mt-0.5 inline-block">Deleted {new Date(song.deleted_at).toLocaleDateString('id-ID')}</span>
                                                )}
                                            </td>
                                        ))}
                                        <td className="p-4 px-3 text-right whitespace-nowrap">
                                            {song.deleted_at ? (
                                                <div className="flex justify-end gap-2">
                                                    <button onClick={() => handleRestore(song.id, song.title)} className="text-xs px-3 py-1.5 bg-emerald-950/20 text-emerald-400 hover:bg-emerald-950/40 border border-emerald-900/30 rounded-lg transition-all">
                                                        Restore
                                                    </button>
                                                    <button onClick={() => handleForceDelete(song.id, song.title)} className="text-xs px-3 py-1.5 bg-red-950/20 text-red-400 hover:bg-red-950/40 border border-red-900/30 rounded-lg transition-all">
                                                        Delete Permanent
                                                    </button>
                                                </div>
                                            ) : (
                                                <div className="flex justify-end gap-2">
                                                    <button onClick={() => openEditModal(song)} className="p-1.5 hover:bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-foreground rounded-lg transition-colors" title="Edit">
                                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                                        </svg>
                                                    </button>
                                                    <button onClick={() => handleDelete(song)} className="p-1.5 hover:bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-red-400 rounded-lg transition-colors" title="Move to Trash">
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

            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={closeModal} />
                    <div className="relative w-full max-w-4xl bg-white dark:bg-slate-900 border border-border rounded-2xl overflow-hidden shadow-2xl p-6 animate-fade-in-up">
                        <h3 className="text-lg font-bold font-['Outfit'] text-slate-900 dark:text-white mb-6 border-b border-border pb-3">
                            {editingSong ? 'Edit Data Lagu Pujian' : 'Tambah Lagu Pujian Baru'}
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <form onSubmit={handleSubmit} className="space-y-4 max-h-[75vh] overflow-y-auto pr-2">
                            {fieldConfigs.map((field) => {
                                if (field.field_type === 'boolean') {
                                    return (
                                        <div key={field.field_name} className="flex flex-col justify-end py-1">
                                            <label className="flex items-center gap-2 cursor-pointer py-2 text-sm text-slate-600 dark:text-slate-400 hover:text-foreground transition-colors">
                                                <input type="checkbox" checked={!!data[field.field_name]} onChange={(e) => setData(field.field_name, e.target.checked)} className="rounded bg-background border-border text-blue-600 focus:ring-blue-500 w-4 h-4" />
                                                {field.label}
                                            </label>
                                            {errors[field.field_name] && <div className="text-xs text-red-400 mt-1">{errors[field.field_name]}</div>}
                                        </div>
                                    );
                                }
                                if (field.field_type === 'select') {
                                    return (
                                        <div key={field.field_name}>
                                            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">{field.label}</label>
                                            <select value={data[field.field_name] || ''} onChange={(e) => setData(field.field_name, e.target.value)} className="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:border-primary/50">
                                                <option value="">{field.placeholder || `Pilih ${field.label}...`}</option>
                                                {(field.select_options || []).map((opt, oIdx) => <option key={oIdx} value={opt}>{opt}</option>)}
                                            </select>
                                            {errors[field.field_name] && <div className="text-xs text-red-400 mt-1">{errors[field.field_name]}</div>}
                                        </div>
                                    );
                                }
                                if (field.field_type === 'long_text') {
                                    return (
                                        <div key={field.field_name}>
                                            <div className="flex justify-between items-center mb-1.5">
                                                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{field.label}</label>
                                                {field.field_name === 'lyrics' && (
                                                    <span className="text-[10px] text-slate-500 dark:text-slate-500 dark:text-slate-400 font-mono">Contoh: [G] Sungguh ku [C] bangga</span>
                                                )}
                                            </div>
                                            <textarea required={!!field.is_required} rows={field.field_name === 'lyrics' ? "10" : "4"} placeholder={field.placeholder} value={data[field.field_name] || ''} onChange={(e) => setData(field.field_name, e.target.value)} className={`w-full px-4 py-2.5 bg-background border border-border rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:border-primary/50 min-h-[100px] ${field.field_name === 'lyrics' ? 'font-mono leading-relaxed' : 'font-sans'}`} />
                                            {errors[field.field_name] && <div className="text-xs text-red-400 mt-1">{errors[field.field_name]}</div>}
                                        </div>
                                    );
                                }
                                if (field.field_type === 'image') {
                                    return (
                                        <div key={field.field_name}>
                                            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">{field.label}</label>
                                            <input type="file" accept="image/*" ref={fileInputRef} onChange={(e) => setData(field.field_name, e.target.files[0])} className="w-full px-4 py-2 bg-background border border-border rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:border-primary/50 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-slate-100 dark:bg-slate-800 file:text-slate-600 dark:text-slate-400 hover:file:bg-slate-750 file:cursor-pointer" />
                                            {data['_current_' + field.field_name] && (
                                                <div className="mt-2 relative w-20 h-20 rounded-lg overflow-hidden border border-border">
                                                    <img src={'/storage/' + data['_current_' + field.field_name]} className="object-cover w-full h-full" alt="Cover" />
                                                </div>
                                            )}
                                            {errors[field.field_name] && <div className="text-xs text-red-400 mt-1">{errors[field.field_name]}</div>}
                                        </div>
                                    );
                                }
                                const typeMapping = { number: 'number', email: 'email', date: 'date', datetime: 'datetime-local' };
                                const inputType = typeMapping[field.field_type] || 'text';
                                return (
                                    <div key={field.field_name}>
                                        <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">{field.label}</label>
                                        <input type={inputType} required={!!field.is_required} placeholder={field.placeholder} value={data[field.field_name] || ''} onChange={(e) => setData(field.field_name, e.target.value)} className="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:border-primary/50" />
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
                                    modelClass="Song"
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
                    model="song"
                    modelClass="Song"
                    fieldConfigs={fieldConfigs}
                    onClose={() => setShowImport(false)}
                    onSuccess={() => router.reload({ only: ['songs'] })}
                />
            )}
            {showOcr && (
                <OcrModal
                    model="song"
                    onClose={() => setShowOcr(false)}
                    onSuccess={openCreateModalWithOcr}
                />
            )}
        </DeveloperLayout>
    );
}