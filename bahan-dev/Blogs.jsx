import DeveloperLayout from '@/Layouts/DeveloperLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { useState, useRef } from 'react';
import AiSmartFiller from '@/Components/AiSmartFiller';

export default function Blogs({ blogs, filters, fieldConfigs = [] }) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');
    const [tab, setTab] = useState(filters.tab || 'all');
    
    // Modal states
    const [isOpen, setIsOpen] = useState(false);
    const [editingBlog, setEditingBlog] = useState(null);
    const fileInputRef = useRef(null);

    // Dynamically build the initial state object
    const getInitialFormState = () => {
        const state = {};
        fieldConfigs.forEach(field => {
            if (field.field_type === 'boolean') {
                state[field.field_name] = field.default_value === '1' || field.default_value === 'true' || field.default_value === true;
            } else if (field.field_type === 'image') {
                state[field.field_name] = null;
            } else {
                state[field.field_name] = field.default_value || '';
            }
        });
        return state;
    };

    const { data, setData, post, errors, reset, processing } = useForm(getInitialFormState());

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        updateFilters({ search, status, tab });
    };

    const updateFilters = (newFilters) => {
        router.get(route('blogs.index'), newFilters, {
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

    const openCreateModal = () => {
        reset();
        setEditingBlog(null);
        setIsOpen(true);
    };

    const openEditModal = (blog) => {
        setEditingBlog(blog);
        
        const editState = {};
        fieldConfigs.forEach(field => {
            const val = blog[field.field_name] !== undefined 
                ? blog[field.field_name] 
                : (blog.custom_fields && blog.custom_fields[field.field_name]);

            if (field.field_type === 'boolean') {
                editState[field.field_name] = !!val;
            } else if (field.field_type === 'image') {
                editState[field.field_name] = null;
                editState['_current_' + field.field_name] = blog.image || (blog.custom_fields && blog.custom_fields[field.field_name]);
            } else {
                editState[field.field_name] = val !== null && val !== undefined ? val : '';
            }
        });

        setData(editState);
        setIsOpen(true);
    };

    const closeModal = () => {
        setIsOpen(false);
        setEditingBlog(null);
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

        if (editingBlog) {
            formData.append('_method', 'PATCH');
            router.post(route('blogs.update', editingBlog.id), formData, {
                onSuccess: () => closeModal(),
            });
        } else {
            router.post(route('blogs.store'), formData, {
                onSuccess: () => closeModal(),
            });
        }
    };

    const handleDelete = (blog) => {
        if (confirm(`Pindahkan artikel "${blog.title}" ke tempat sampah?`)) {
            router.delete(route('blogs.destroy', blog.id));
        }
    };

    const handleRestore = (id, title) => {
        if (confirm(`Pulihkan artikel "${title}"?`)) {
            router.post(route('blogs.restore', id));
        }
    };

    const handleForceDelete = (id, title) => {
        if (confirm(`HAPUS PERMANEN "${title}"? Tindakan ini tidak dapat dibatalkan.`)) {
            router.delete(route('blogs.force-delete', id));
        }
    };

    return (
        <DeveloperLayout header="Blogs Management">
            <Head title="Manage Blogs" />

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                <div>
                    <h2 className="text-xl font-bold font-['Outfit'] text-white">Renungan & Artikel</h2>
                    <p className="text-slate-400 text-xs sm:text-sm">Tulis, edit, dan kelola artikel renungan persekutuan BOLU.</p>
                </div>
                {tab !== 'trash' && (
                    <button
                        onClick={openCreateModal}
                        className="btn-primary flex items-center gap-2"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Write Post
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
                    Published & Drafts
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
                        {blogs.filter(b => b.deleted_at).length || blogs.only_trash_count || 0}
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
                            placeholder="Cari judul atau isi konten..."
                            className="w-full pl-9 pr-4 py-2.5 bg-slate-800 border border-slate-700/60 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/30 transition-all"
                        />
                    </div>

                    {tab !== 'trash' && (
                        <select
                            value={status}
                            onChange={(e) => handleFilterChange(e.target.value)}
                            className="bg-slate-800 border border-slate-700/60 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-blue-500/50"
                        >
                            <option value="">Semua Status</option>
                            <option value="published">Diterbitkan (Published)</option>
                            <option value="draft">Draft</option>
                        </select>
                    )}
                    <button
                        type="submit"
                        className="px-5 py-2.5 bg-slate-800 text-white rounded-xl text-sm font-medium hover:bg-slate-700 transition-colors border border-slate-750"
                    >
                        Search
                    </button>
                </form>
            </div>

            {/* Blogs List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {blogs.length === 0 ? (
                    <div className="col-span-full bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-500">
                        Tidak ada artikel blog ditemukan.
                    </div>
                ) : (
                    blogs.map((blog) => (
                        <div
                            key={blog.id}
                            className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col group hover:border-slate-700 transition-all duration-300"
                        >
                            {blog.image && (
                                <div className="h-40 overflow-hidden relative">
                                    <img
                                        src={blog.image}
                                        alt={blog.title}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                    {blog.deleted_at && (
                                        <div className="absolute inset-0 bg-red-950/80 backdrop-blur-xs flex items-center justify-center font-bold text-red-400 text-xs uppercase tracking-wider">
                                            Deleted
                                        </div>
                                    )}
                                </div>
                            )}
                            <div className="p-5 flex-1 flex flex-col">
                                <div className="flex items-center justify-between gap-2 mb-3">
                                    <span className="text-xs text-slate-500">
                                        {new Date(blog.created_at).toLocaleDateString('id-ID', {
                                            day: 'numeric', month: 'short', year: 'numeric'
                                        })}
                                    </span>
                                    {!blog.deleted_at && (
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${
                                            blog.status === 'published'
                                                ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/30'
                                                : 'bg-slate-800 text-slate-400 border border-slate-700/60'
                                        }`}>
                                            {blog.status}
                                        </span>
                                    )}
                                </div>
                                <h3 className="font-['Outfit'] font-semibold text-lg text-white mb-2 line-clamp-2">
                                    {blog.title}
                                </h3>
                                <p className="text-slate-400 text-xs sm:text-sm line-clamp-3 mb-6 flex-1">
                                    {blog.content?.replace(/<[^>]*>/g, '') || ''}
                                </p>

                                <div className="flex items-center justify-between pt-4 border-t border-slate-800 mt-auto">
                                    <span className="text-xs text-slate-650 font-mono">
                                        /{blog.slug}
                                    </span>
                                    {blog.deleted_at ? (
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleRestore(blog.id, blog.title)}
                                                className="text-xs px-2.5 py-1 bg-emerald-950/20 text-emerald-400 hover:bg-emerald-950/40 border border-emerald-900/30 rounded-lg transition-colors"
                                            >
                                                Restore
                                            </button>
                                            <button
                                                onClick={() => handleForceDelete(blog.id, blog.title)}
                                                className="text-xs px-2.5 py-1 bg-red-950/20 text-red-400 hover:bg-red-950/40 border border-red-900/30 rounded-lg transition-colors"
                                            >
                                                Delete Permanent
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => openEditModal(blog)}
                                                className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors"
                                            >
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                                </svg>
                                            </button>
                                            <button
                                                onClick={() => handleDelete(blog)}
                                                className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-red-400 rounded-lg transition-colors"
                                            >
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Modal Dialog */}
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={closeModal} />
                    
                    <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl p-6 animate-fade-in-up">
                        <h3 className="text-lg font-bold font-['Outfit'] text-white mb-6 border-b border-slate-800 pb-3">
                            {editingBlog ? 'Edit Artikel Blog' : 'Tulis Artikel Baru'}
                        </h3>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <form onSubmit={handleSubmit} className="space-y-4 max-h-[75vh] overflow-y-auto pr-2">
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
                                            {errors[field.field_name] && <div className="text-xs text-red-450 mt-1">{errors[field.field_name]}</div>}
                                        </div>
                                    );
                                }

                                if (field.field_type === 'long_text') {
                                    return (
                                        <div key={field.field_name}>
                                            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">{field.label}</label>
                                            <textarea
                                                required={!!field.is_required}
                                                rows="6"
                                                placeholder={field.placeholder}
                                                value={data[field.field_name] || ''}
                                                onChange={(e) => setData(field.field_name, e.target.value)}
                                                className="w-full px-4 py-2.5 bg-slate-850 border border-slate-700/80 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500/50 min-h-[120px] font-sans"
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
                                                className="w-full px-4 py-2 bg-slate-850 border border-slate-700/80 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500/50 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-slate-800 file:text-slate-350 hover:file:bg-slate-750 file:cursor-pointer"
                                            />
                                            {data['_current_' + field.field_name] && (
                                                <div className="mt-2 relative w-20 h-20 rounded-lg overflow-hidden border border-slate-700">
                                                    <img src={data['_current_' + field.field_name]} className="object-cover w-full h-full" alt="Cover" />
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
                        
                        <div className="max-h-[75vh] overflow-y-auto pr-2">
                             <AiSmartFiller
                                 modelClass="Blog"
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
