import DeveloperLayout from '@/Layouts/DeveloperLayout';
import { Head, Link, useForm, router } from '@inertiajs/react';
import { useState } from 'react';
import AiSmartFiller from '@/Components/AiSmartFiller';

export default function Members({ members, filters, fieldConfigs = [] }) {
    const [search, setSearch] = useState(filters.search || '');
    const [role, setRole] = useState(filters.role || '');
    const [status, setStatus] = useState(filters.status || '');
    const [tab, setTab] = useState(filters.tab || 'all');
    
    // Modal states
    const [isOpen, setIsOpen] = useState(false);
    const [editingMember, setEditingMember] = useState(null);

    // Dynamically build the initial state object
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

    const { data, setData, post, patch, delete: destroy, errors, reset, processing } = useForm(getInitialFormState());

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        updateFilters({ search, role, status, tab });
    };

    const updateFilters = (newFilters) => {
        router.get(route('members.index'), newFilters, {
            preserveState: true,
            replace: true,
        });
    };

    const handleTabChange = (newTab) => {
        setTab(newTab);
        updateFilters({ search, role, status, tab: newTab });
    };

    const handleFilterChange = (field, value) => {
        let nextFilters = { search, role, status, tab };
        if (field === 'role') {
            setRole(value);
            nextFilters.role = value;
        } else if (field === 'status') {
            setStatus(value);
            nextFilters.status = value;
        }
        updateFilters(nextFilters);
    };

    const openCreateModal = () => {
        reset();
        setEditingMember(null);
        setIsOpen(true);
    };

    const openEditModal = (member) => {
        setEditingMember(member);
        
        const editState = {};
        fieldConfigs.forEach(field => {
            // First check direct model attribute, then custom_fields json array
            const val = member[field.field_name] !== undefined 
                ? member[field.field_name] 
                : (member.custom_fields && member.custom_fields[field.field_name]);
                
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
        setEditingMember(null);
        reset();
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editingMember) {
            patch(route('members.update', editingMember.id), {
                onSuccess: () => closeModal(),
            });
        } else {
            post(route('members.store'), {
                onSuccess: () => closeModal(),
            });
        }
    };

    const handleDelete = (member) => {
        if (confirm(`Pindahkan ${member.name} ke tempat sampah?`)) {
            destroy(route('members.destroy', member.id));
        }
    };

    const handleRestore = (id, name) => {
        if (confirm(`Pulihkan anggota ${name}?`)) {
            router.post(route('members.restore', id));
        }
    };

    const handleForceDelete = (id, name) => {
        if (confirm(`HAPUS PERMANEN anggota ${name}? Tindakan ini tidak dapat dibatalkan.`)) {
            router.delete(route('members.force-delete', id));
        }
    };

    return (
        <DeveloperLayout header="Members Management">
            <Head title="Manage Members" />

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                <div>
                    <h2 className="text-xl font-bold font-['Outfit'] text-white">Anggota Persekutuan</h2>
                    <p className="text-slate-400 text-xs sm:text-sm">Database jemaat, pemusik, penyanyi, dan petugas pelayanan.</p>
                </div>
                {tab !== 'trash' && (
                    <button
                        onClick={openCreateModal}
                        className="btn-primary flex items-center gap-2"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Add Member
                    </button>
                )}
            </div>

            {/* Tabs */}
            <div className="flex border-b border-slate-800 mb-6">
                <button
                    onClick={() => handleTabChange('all')}
                    className={`px-4 py-2.5 font-['Outfit'] font-semibold text-sm border-b-2 transition-all ${
                        tab === 'all'
                            ? 'border-blue-500 text-blue-400'
                            : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                >
                    Active Members
                </button>
                <button
                    onClick={() => handleTabChange('trash')}
                    className={`px-4 py-2.5 font-['Outfit'] font-semibold text-sm border-b-2 transition-all flex items-center gap-2 ${
                        tab === 'trash'
                            ? 'border-blue-500 text-blue-400'
                            : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                >
                    Trash Bin
                    <span className="bg-slate-800 text-slate-400 text-xs px-1.5 py-0.5 rounded-full">
                        {members.filter(m => m.deleted_at).length || members.only_trash_count || 0}
                    </span>
                </button>
            </div>

            {/* Filter Bar */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 mb-6">
                <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari nama, email, atau telepon..."
                            className="w-full pl-9 pr-4 py-2.5 bg-slate-800 border border-slate-700/60 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/30 transition-all"
                        />
                    </div>

                    {tab !== 'trash' && (
                        <div className="flex flex-wrap sm:flex-nowrap gap-4">
                            <select
                                value={role}
                                onChange={(e) => handleFilterChange('role', e.target.value)}
                                className="bg-slate-800 border border-slate-700/60 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-blue-500/50"
                            >
                                <option value="">Semua Role</option>
                                <option value="Pemusik">Pemusik</option>
                                <option value="Penyanyi">Penyanyi</option>
                                <option value="Multimedia">Multimedia</option>
                                <option value="Soundman">Soundman</option>
                                <option value="Jemaat">Jemaat</option>
                            </select>

                            <select
                                value={status}
                                onChange={(e) => handleFilterChange('status', e.target.value)}
                                className="bg-slate-800 border border-slate-700/60 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-blue-500/50"
                            >
                                <option value="">Semua Status</option>
                                <option value="active">Aktif</option>
                                <option value="inactive">Non-aktif</option>
                            </select>
                        </div>
                    )}
                    <button
                        type="submit"
                        className="px-5 py-2.5 bg-slate-800 text-white rounded-xl text-sm font-medium hover:bg-slate-700 transition-colors border border-slate-750"
                    >
                        Apply Filters
                    </button>
                </form>
            </div>

            {/* List Table */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-slate-800 text-xs font-semibold text-slate-400 bg-slate-900/50 font-['Outfit']">
                                <th className="p-4 pl-6">Name</th>
                                <th className="p-4">Contact</th>
                                <th className="p-4">Role</th>
                                <th className="p-4">Status</th>
                                <th className="p-4 pr-6 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60 text-sm">
                            {members.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="p-8 text-center text-slate-500">
                                        Tidak ada data anggota ditemukan.
                                    </td>
                                </tr>
                            ) : (
                                members.map((member) => (
                                    <tr key={member.id} className="hover:bg-slate-800/10 transition-colors">
                                        <td className="p-4 pl-6">
                                            <div className="font-semibold text-white">{member.name}</div>
                                            {member.deleted_at && (
                                                <span className="text-[10px] text-red-400 bg-red-950/30 border border-red-900/30 px-1.5 py-0.5 rounded-full mt-0.5 inline-block">
                                                    Deleted {new Date(member.deleted_at).toLocaleDateString('id-ID')}
                                                </span>
                                            )}
                                        </td>
                                        <td className="p-4">
                                            <div className="text-slate-300">{member.email || '-'}</div>
                                            <div className="text-slate-500 text-xs">{member.phone || '-'}</div>
                                            {member.custom_fields && Object.entries(member.custom_fields).map(([key, val]) => {
                                                const conf = fieldConfigs.find(c => c.field_name === key);
                                                if (!conf || val === null || val === undefined || val === '') return null;
                                                return (
                                                    <div key={key} className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                                                        <span className="text-slate-500 font-semibold">{conf.label}:</span>
                                                        <span>{val.toString()}</span>
                                                    </div>
                                                );
                                            })}
                                        </td>
                                        <td className="p-4">
                                            <span className="badge badge-blue">
                                                {member.role}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                                                member.is_active ? 'text-emerald-400' : 'text-slate-500'
                                            }`}>
                                                <span className={`w-2 h-2 rounded-full ${
                                                    member.is_active ? 'bg-emerald-400' : 'bg-slate-500'
                                                }`} />
                                                {member.is_active ? 'Aktif' : 'Non-aktif'}
                                            </span>
                                        </td>
                                        <td className="p-4 pr-6 text-right">
                                            {member.deleted_at ? (
                                                <div className="flex justify-end gap-2">
                                                    <button
                                                        onClick={() => handleRestore(member.id, member.name)}
                                                        className="text-xs px-3 py-1.5 bg-emerald-950/20 text-emerald-400 hover:bg-emerald-950/40 border border-emerald-900/30 rounded-lg transition-all"
                                                    >
                                                        Restore
                                                    </button>
                                                    <button
                                                        onClick={() => handleForceDelete(member.id, member.name)}
                                                        className="text-xs px-3 py-1.5 bg-red-950/20 text-red-400 hover:bg-red-950/40 border border-red-900/30 rounded-lg transition-all"
                                                    >
                                                        Delete Permanently
                                                    </button>
                                                </div>
                                            ) : (
                                                <div className="flex justify-end gap-2">
                                                    <button
                                                        onClick={() => openEditModal(member)}
                                                        className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors"
                                                        title="Edit"
                                                    >
                                                        <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                                        </svg>
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(member)}
                                                        className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-red-400 rounded-lg transition-colors"
                                                        title="Move to Trash"
                                                    >
                                                        <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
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

            {/* Modal Dialog */}
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={closeModal} />
                    
                    <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl p-6 animate-fade-in-up">
                        <h3 className="text-lg font-bold font-['Outfit'] text-white mb-6 border-b border-slate-800 pb-3">
                            {editingMember ? 'Edit Data Anggota' : 'Tambah Anggota Baru'}
                        </h3>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <form onSubmit={handleSubmit} className="space-y-4">
                            {fieldConfigs.map((field) => {
                                if (field.field_type === 'boolean') {
                                    return (
                                        <div key={field.field_name} className="flex flex-col justify-end py-1">
                                            <label className="flex items-center gap-2 cursor-pointer py-2 text-sm text-slate-350 hover:text-white transition-colors">
                                                <input
                                                    type="checkbox"
                                                    checked={!!data[field.field_name]}
                                                    onChange={(e) => setData(field.field_name, e.target.checked)}
                                                    className="rounded bg-slate-850 border-slate-700 text-blue-600 focus:ring-blue-500 w-4 h-4"
                                                />
                                                {field.label}
                                            </label>
                                            {errors[field.field_name] && <div className="text-xs text-red-400 mt-1">{errors[field.field_name]}</div>}
                                        </div>
                                    );
                                }

                                if (field.field_type === 'select') {
                                    return (
                                        <div key={field.field_name}>
                                            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">{field.label}</label>
                                            <select
                                                value={data[field.field_name] || ''}
                                                onChange={(e) => setData(field.field_name, e.target.value)}
                                                className="w-full px-4 py-2.5 bg-slate-850 border border-slate-700/80 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500/50"
                                            >
                                                <option value="">{field.placeholder || `Pilih ${field.label}...`}</option>
                                                {(field.select_options || []).map((opt, oIdx) => (
                                                    <option key={oIdx} value={opt}>{opt}</option>
                                                ))}
                                            </select>
                                            {errors[field.field_name] && <div className="text-xs text-red-400 mt-1">{errors[field.field_name]}</div>}
                                        </div>
                                    );
                                }

                                if (field.field_type === 'long_text') {
                                    return (
                                        <div key={field.field_name}>
                                            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">{field.label}</label>
                                            <textarea
                                                required={!!field.is_required}
                                                placeholder={field.placeholder}
                                                value={data[field.field_name] || ''}
                                                onChange={(e) => setData(field.field_name, e.target.value)}
                                                className="w-full px-4 py-2.5 bg-slate-850 border border-slate-700/80 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500/50 min-h-[100px]"
                                            />
                                            {errors[field.field_name] && <div className="text-xs text-red-400 mt-1">{errors[field.field_name]}</div>}
                                        </div>
                                    );
                                }

                                if (field.field_type === 'image') {
                                    return (
                                        <div key={field.field_name}>
                                            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">{field.label}</label>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={(e) => setData(field.field_name, e.target.files[0])}
                                                className="w-full px-4 py-2 bg-slate-850 border border-slate-700/80 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500/50 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-650 file:text-white hover:file:bg-blue-600 file:cursor-pointer"
                                            />
                                            {data[field.field_name] && typeof data[field.field_name] === 'string' && (
                                                <div className="mt-2 relative w-20 h-20 rounded-lg overflow-hidden border border-slate-700">
                                                    <img src={data[field.field_name]} className="object-cover w-full h-full" alt="Preview" />
                                                </div>
                                            )}
                                            {errors[field.field_name] && <div className="text-xs text-red-400 mt-1">{errors[field.field_name]}</div>}
                                        </div>
                                    );
                                }

                                const typeMapping = {
                                    number: 'number',
                                    email: 'email',
                                    date: 'date',
                                    datetime: 'datetime-local',
                                };
                                const inputType = typeMapping[field.field_type] || 'text';

                                return (
                                    <div key={field.field_name}>
                                        <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">{field.label}</label>
                                        <input
                                            type={inputType}
                                            required={!!field.is_required}
                                            placeholder={field.placeholder}
                                            value={data[field.field_name] || ''}
                                            onChange={(e) => setData(field.field_name, e.target.value)}
                                            className="w-full px-4 py-2.5 bg-slate-850 border border-slate-700/80 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500/50"
                                        />
                                        {errors[field.field_name] && <div className="text-xs text-red-400 mt-1">{errors[field.field_name]}</div>}
                                    </div>
                                );
                            })}

                            <div className="flex justify-end gap-3 pt-4 border-t border-slate-800 mt-6">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="px-4 py-2 bg-slate-800 text-slate-300 hover:text-white rounded-xl text-sm transition-colors"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="btn-primary"
                                >
                                    {processing ? 'Menyimpan...' : 'Simpan'}
                                </button>
                            </div>
                        </form>
                        
                        <div>
                             <AiSmartFiller
                                 modelClass="Member"
                                 onDataExtracted={(extracted) => {
                                     Object.entries(extracted).forEach(([key, val]) => {
                                         setData(key, val);
                                     });
                                 }}
                             />
                        </div>
                        </div>
                    </div>
                </div>
            )}
        </DeveloperLayout>
    );
}
