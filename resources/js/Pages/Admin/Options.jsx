import DeveloperLayout from '@/Layouts/DeveloperLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { useState, useMemo } from 'react';

// ──────────────────────────────────────────────────
// Icon components
// ──────────────────────────────────────────────────
const Icons = {
    Search: () => (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
    ),
    Plus: () => (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
    ),
    Edit: () => (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
        </svg>
    ),
    Trash: () => (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
    ),
    Close: () => (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
    ),
    Cube: () => (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
    ),
    Form: () => (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
    ),
    Grid: () => (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
        </svg>
    ),
    Grip: () => (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 6h.01M12 6h.01M16 6h.01M8 12h.01M12 12h.01M16 12h.01M8 18h.01M12 18h.01M16 18h.01" />
        </svg>
    ),
    ChevronDown: () => (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
    ),
    Sparkle: () => (
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z" />
        </svg>
    ),
};

// ──────────────────────────────────────────────────
// Model color palette
// ──────────────────────────────────────────────────
const MODEL_COLORS = {
    Member:  { bg: 'from-violet-500/20 to-purple-500/20', border: 'border-violet-500/30', text: 'text-violet-400', badge: 'bg-violet-500/20 text-violet-300', dot: 'bg-violet-400' },
    Blog:    { bg: 'from-sky-500/20 to-blue-500/20',      border: 'border-sky-500/30',    text: 'text-sky-400',    badge: 'bg-sky-500/20 text-sky-300',       dot: 'bg-sky-400' },
    Song:    { bg: 'from-amber-500/20 to-orange-500/20',  border: 'border-amber-500/30',  text: 'text-amber-400',  badge: 'bg-amber-500/20 text-amber-300',   dot: 'bg-amber-400' },
    Jadwal:  { bg: 'from-emerald-500/20 to-teal-500/20',  border: 'border-emerald-500/30',text: 'text-emerald-400',badge: 'bg-emerald-500/20 text-emerald-300', dot: 'bg-emerald-400' },
};
const DEFAULT_COLOR = { bg: 'from-slate-500/20 to-gray-500/20', border: 'border-slate-500/30', text: 'text-slate-500 dark:text-slate-400', badge: 'bg-slate-500/20 text-slate-700 dark:text-slate-300', dot: 'bg-slate-400' };

function getModelColor(model) {
    return MODEL_COLORS[model] || DEFAULT_COLOR;
}

// ──────────────────────────────────────────────────
// Field type icon / style
// ──────────────────────────────────────────────────
const FIELD_TYPE_ICONS = {
    short_text:  { icon: 'Aa', color: 'text-primary bg-blue-500/10' },
    long_text:   { icon: '¶',  color: 'text-purple-400 bg-purple-500/10' },
    number:      { icon: '#',  color: 'text-amber-400 bg-amber-500/10' },
    email:       { icon: '@',  color: 'text-cyan-400 bg-cyan-500/10' },
    select:      { icon: '▾',  color: 'text-emerald-400 bg-emerald-500/10' },
    boolean:     { icon: '◉',  color: 'text-pink-400 bg-pink-500/10' },
    date:        { icon: '📅', color: 'text-orange-400 bg-orange-500/10' },
    datetime:    { icon: '🕐', color: 'text-teal-400 bg-teal-500/10' },
    image:       { icon: '🖼', color: 'text-indigo-400 bg-indigo-500/10' },
};

// ──────────────────────────────────────────────────
// Tab constants
// ──────────────────────────────────────────────────
const TABS = {
    CRUD: 'crud',
    SELECTIONS: 'selections',
    AI: 'ai',
};

export default function Options({ fields, availableModels, fieldTypes, modelFieldCounts, filters, selections, selectionGroups }) {
    // ── Tab state ──
    const [activeTab, setActiveTab] = useState(TABS.CRUD);

    // ── CRUD Fields state ──
    const [search, setSearch] = useState(filters.search || '');
    const [activeModel, setActiveModel] = useState(filters.model || '');
    const [isFieldModalOpen, setIsFieldModalOpen] = useState(false);
    
    // Batch editor states
    const [batchModelClass, setBatchModelClass] = useState('');
    const [batchFields, setBatchFields] = useState([]);

    // ── Selections state (legacy) ──
    const [selSearch, setSelSearch] = useState('');
    const [selGroup, setSelGroup] = useState('');
    const [isSelModalOpen, setIsSelModalOpen] = useState(false);
    const [editingSel, setEditingSel] = useState(null);

    const selForm = useForm({
        _section: 'selection',
        group_name: '',
        key_name: '',
        value: '',
        label: '',
        sort_order: 0,
        is_active: true,
    });

    // AI Settings form
    const initialApiKey = selections.find(s => s.group_name === 'ai_settings' && s.key_name === 'gemini_api_key')?.value || '';
    const initialModel = selections.find(s => s.group_name === 'ai_settings' && s.key_name === 'gemini_model')?.value || 'gemini-1.5-flash';
    const aiForm = useForm({
        gemini_api_key: initialApiKey,
        gemini_model: initialModel,
    });

    const handleAiSubmit = (e) => {
        e.preventDefault();
        aiForm.post(route('options.ai-settings'), {
            preserveScroll: true,
        });
    };

    // ──────────────────────────────────────────────────
    // CRUD Fields Handlers (Batch Mode)
    // ──────────────────────────────────────────────────
    const handleModelFilter = (model) => {
        setActiveModel(model);
        router.get(route('options.index'), { search, model }, {
            preserveState: true,
            replace: true,
        });
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        router.get(route('options.index'), { search, model: activeModel }, {
            preserveState: true,
            replace: true,
        });
    };

    const openConfigureModal = (model) => {
        setBatchModelClass(model);
        const modelFields = fields.filter(f => f.model_class === model);
        const mapped = modelFields.map(f => ({
            id: f.id || null,
            field_name: f.field_name,
            field_type: f.field_type,
            label: f.label,
            placeholder: f.placeholder || '',
            is_required: !!f.is_required,
            validation_rules: f.validation_rules || '',
            select_options: f.select_options || [],
            options_text: (f.select_options || []).join(', '),
            default_value: f.default_value || '',
            sort_order: f.sort_order,
            is_active: !!f.is_active,
        }));
        mapped.sort((a, b) => a.sort_order - b.sort_order);
        setBatchFields(mapped);
        setIsFieldModalOpen(true);
    };

    const closeFieldModal = () => {
        setIsFieldModalOpen(false);
        setBatchModelClass('');
        setBatchFields([]);
    };

    const addBatchFieldRow = () => {
        const nextOrder = batchFields.length > 0
            ? Math.max(...batchFields.map(f => f.sort_order)) + 1
            : 1;

        setBatchFields([...batchFields, {
            id: null,
            field_name: '',
            field_type: 'short_text',
            label: '',
            placeholder: '',
            is_required: false,
            validation_rules: '',
            select_options: [],
            options_text: '',
            default_value: '',
            sort_order: nextOrder,
            is_active: true,
        }]);
    };

    const updateBatchFieldRow = (index, key, value) => {
        const updated = [...batchFields];
        updated[index][key] = value;

        if (key === 'field_name') {
            updated[index]['field_name'] = value.toLowerCase().replace(/[^a-z0-9_]/g, '_');
        }

        if (key === 'options_text') {
            updated[index]['select_options'] = value.split(',').map(s => s.trim()).filter(Boolean);
        }

        setBatchFields(updated);
    };

    const removeBatchFieldRow = (index) => {
        setBatchFields(batchFields.filter((_, i) => i !== index));
    };

    const moveBatchFieldRow = (index, direction) => {
        if (direction === 'up' && index === 0) return;
        if (direction === 'down' && index === batchFields.length - 1) return;
        const newIndex = direction === 'up' ? index - 1 : index + 1;
        const updated = [...batchFields];

        const temp = updated[index];
        updated[index] = updated[newIndex];
        updated[newIndex] = temp;

        updated.forEach((f, idx) => {
            f.sort_order = idx + 1;
        });

        setBatchFields(updated);
    };

    const handleBatchSubmit = (e) => {
        e.preventDefault();
        
        for (let i = 0; i < batchFields.length; i++) {
            const f = batchFields[i];
            if (!f.field_name || !f.label) {
                alert(`Baris ke-${i + 1}: Nama Field dan Label UI wajib diisi.`);
                return;
            }
        }

        router.post(route('options.store'), {
            model_class: batchModelClass,
            fields: batchFields,
        }, {
            onSuccess: () => {
                closeFieldModal();
            }
        });
    };

    const handleDeleteField = (field) => {
        if (confirm(`Hapus field "${field.label}" (${field.field_name}) dari ${field.model_class}?`)) {
            router.delete(route('options.destroy', field.id));
        }
    };

    // ──────────────────────────────────────────────────
    // Selection Handlers (Legacy)
    // ──────────────────────────────────────────────────
    const filteredSelections = useMemo(() => {
        let result = selections;
        if (selGroup) result = result.filter(s => s.group_name === selGroup);
        if (selSearch) {
            const q = selSearch.toLowerCase();
            result = result.filter(s =>
                s.group_name.toLowerCase().includes(q) ||
                s.key_name.toLowerCase().includes(q) ||
                s.label.toLowerCase().includes(q) ||
                s.value.toLowerCase().includes(q)
            );
        }
        return result;
    }, [selections, selGroup, selSearch]);

    const openCreateSelModal = () => {
        selForm.reset();
        selForm.setData('_section', 'selection');
        setEditingSel(null);
        setIsSelModalOpen(true);
    };

    const openEditSelModal = (sel) => {
        setEditingSel(sel);
        selForm.setData({
            _section: 'selection',
            group_name: sel.group_name,
            key_name: sel.key_name,
            value: sel.value,
            label: sel.label,
            sort_order: sel.sort_order,
            is_active: !!sel.is_active,
        });
        setIsSelModalOpen(true);
    };

    const closeSelModal = () => {
        setIsSelModalOpen(false);
        setEditingSel(null);
        selForm.reset();
    };

    const handleSelSubmit = (e) => {
        e.preventDefault();
        if (editingSel) {
            selForm.patch(route('options.update', editingSel.id), {
                onSuccess: () => closeSelModal(),
            });
        } else {
            selForm.post(route('options.store'), {
                onSuccess: () => closeSelModal(),
            });
        }
    };

    const handleDeleteSel = (sel) => {
        if (confirm(`Hapus opsi "${sel.label}" (${sel.key_name})?`)) {
            selForm.delete(route('options.destroy', sel.id));
        }
    };

    // ──────────────────────────────────────────────────
    // Group fields by model for card display
    // ──────────────────────────────────────────────────
    const groupedFields = useMemo(() => {
        const groups = {};
        fields.forEach(f => {
            if (!groups[f.model_class]) groups[f.model_class] = [];
            groups[f.model_class].push(f);
        });
        return groups;
    }, [fields]);

    // ──────────────────────────────────────────────────
    // RENDER
    // ──────────────────────────────────────────────────
    return (
        <DeveloperLayout header="Controller Options">
            <Head title="Controller Options — CRUD Builder" />

            {/* ══════════════════════════════════════════════
                HEADER
            ══════════════════════════════════════════════ */}
            <div className="mb-8">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3 mb-1">
                            <div className="p-2 rounded-xl bg-gradient-to-br from-blue-500/20 to-violet-500/20 border border-primary/20">
                                <Icons.Form />
                            </div>
                            <h2 className="text-xl font-bold font-['Outfit'] text-slate-900 dark:text-white">
                                CRUD Form Builder
                            </h2>
                        </div>
                        <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm ml-[52px]">
                            Pusat konfigurasi field CRUD — seperti Google Forms untuk setiap model.
                        </p>
                    </div>
                </div>

                {/* Tab Switcher */}
                <div className="flex gap-1 mt-6 p-1 bg-slate-100 dark:bg-slate-800/50 rounded-xl w-fit border border-border/40">
                    <button
                        onClick={() => setActiveTab(TABS.CRUD)}
                        className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                            activeTab === TABS.CRUD
                                ? 'bg-blue-600 text-slate-900 dark:text-white shadow-lg shadow-blue-600/20'
                                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:text-slate-200 hover:bg-muted/50'
                        }`}
                    >
                        <span className="flex items-center gap-2">
                            <Icons.Cube />
                            CRUD Fields
                        </span>
                    </button>
                    <button
                        onClick={() => setActiveTab(TABS.SELECTIONS)}
                        className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                            activeTab === TABS.SELECTIONS
                                ? 'bg-blue-600 text-slate-900 dark:text-white shadow-lg shadow-blue-600/20'
                                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:text-slate-200 hover:bg-muted/50'
                        }`}
                    >
                        <span className="flex items-center gap-2">
                            <Icons.Grid />
                            Dropdown Selections
                        </span>
                    </button>
                    <button
                        onClick={() => setActiveTab(TABS.AI)}
                        className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                            activeTab === TABS.AI
                                ? 'bg-blue-600 text-slate-900 dark:text-white shadow-lg shadow-blue-600/20'
                                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:text-slate-200 hover:bg-muted/50'
                        }`}
                    >
                        <span className="flex items-center gap-2">
                            <Icons.Sparkle />
                            AI Settings
                        </span>
                    </button>
                </div>
            </div>

            {/* ══════════════════════════════════════════════
                TAB: CRUD FIELDS
            ══════════════════════════════════════════════ */}
            {activeTab === TABS.CRUD && (
                <div className="space-y-6">
                    {/* Model Class Cards */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                        {/* "All" card */}
                        <button
                            onClick={() => handleModelFilter('')}
                            className={`relative p-4 rounded-2xl border transition-all duration-300 text-left group hover:scale-[1.02] ${
                                activeModel === ''
                                    ? 'bg-gradient-to-br from-blue-500/20 to-violet-500/20 border-primary/40 shadow-lg shadow-blue-500/10'
                                    : 'bg-slate-900/60 border-border hover:border-border'
                            }`}
                        >
                            <div className="flex items-center gap-3 mb-2">
                                <div className={`w-3 h-3 rounded-full ${activeModel === '' ? 'bg-blue-400 animate-pulse' : 'bg-slate-600'}`} />
                                <span className={`text-sm font-bold font-['Outfit'] ${activeModel === '' ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'}`}>
                                    Semua Model
                                </span>
                            </div>
                            <div className={`text-2xl font-bold font-['Outfit'] ${activeModel === '' ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-500 dark:text-slate-400'}`}>
                                {fields.length}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-500 dark:text-slate-400 mt-0.5">total fields</div>
                        </button>

                        {availableModels.map((model) => {
                            const color = getModelColor(model);
                            const count = modelFieldCounts[model] || 0;
                            const isActive = activeModel === model;
                            return (
                                <button
                                    key={model}
                                    onClick={() => handleModelFilter(model)}
                                    className={`relative p-4 rounded-2xl border transition-all duration-300 text-left group hover:scale-[1.02] ${
                                        isActive
                                            ? `bg-gradient-to-br ${color.bg} ${color.border} shadow-lg`
                                            : 'bg-slate-900/60 border-border hover:border-border'
                                    }`}
                                >
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className={`w-3 h-3 rounded-full ${isActive ? color.dot : 'bg-slate-600'}`} />
                                        <span className={`text-sm font-bold font-['Outfit'] ${isActive ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'}`}>
                                            {model}
                                        </span>
                                    </div>
                                    <div className={`text-2xl font-bold font-['Outfit'] ${isActive ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-500 dark:text-slate-400'}`}>
                                        {count}
                                    </div>
                                    <div className="text-xs text-slate-500 dark:text-slate-500 dark:text-slate-400 mt-0.5">fields</div>
                                    {count === 0 && (
                                        <div className="absolute top-3 right-3">
                                            <span className="flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold text-amber-400 bg-amber-500/10 rounded-full border border-amber-500/20">
                                                <Icons.Sparkle />
                                                Baru
                                            </span>
                                        </div>
                                    )}
                                </button>
                            );
                        })}
                    </div>

                    {/* Search & Add Button */}
                    <div className="flex flex-col sm:flex-row gap-3">
                        <form onSubmit={handleSearchSubmit} className="flex-1 relative">
                            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-500 dark:text-slate-400">
                                <Icons.Search />
                            </div>
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari field name, label, type..."
                                className="w-full pl-9 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-border rounded-xl text-slate-900 dark:text-white placeholder-slate-500 text-sm focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-blue-500/30 transition-all"
                            />
                        </form>
                        {activeModel ? (
                            <button
                                onClick={() => openConfigureModal(activeModel)}
                                className="btn-primary flex items-center gap-2 whitespace-nowrap"
                            >
                                <Icons.Plus />
                                Atur Form Input {activeModel}
                            </button>
                        ) : (
                            <div className="text-slate-550 text-xs flex items-center px-4 border border-border rounded-xl bg-slate-900/40">
                                Pilih salah satu model di atas untuk mengatur input form
                            </div>
                        )}
                    </div>

                    {/* Fields List — Grouped by Model */}
                    {Object.keys(groupedFields).length === 0 ? (
                        <div className="bg-white dark:bg-slate-900 border border-border rounded-2xl p-12 text-center">
                            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-slate-100 dark:bg-slate-800/50 flex items-center justify-center text-muted-foreground">
                                <Icons.Form />
                            </div>
                            <p className="text-slate-500 dark:text-slate-400 font-medium mb-1">Belum ada field yang dikonfigurasi</p>
                            <p className="text-slate-500 dark:text-slate-500 dark:text-slate-400 text-sm mb-6">Pilih model di atas dan tambahkan field pertama.</p>
                            <button onClick={() => openConfigureModal('Member')} className="btn-primary inline-flex items-center gap-2">
                                <Icons.Plus />
                                Atur Form Input Member
                            </button>
                        </div>
                    ) : (
                        Object.entries(groupedFields).map(([model, modelFields]) => {
                            const color = getModelColor(model);
                            return (
                                <div key={model} className="space-y-3">
                                    {/* Model Group Header */}
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-2.5 h-2.5 rounded-full ${color.dot}`} />
                                            <h3 className={`text-base font-bold font-['Outfit'] ${color.text}`}>
                                                {model}
                                            </h3>
                                            <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${color.badge}`}>
                                                {modelFields.length} fields
                                            </span>
                                        </div>
                                        <button
                                            onClick={() => openConfigureModal(model)}
                                            className="text-xs text-blue-450 hover:text-blue-300 font-semibold transition-colors flex items-center gap-1.5 bg-blue-500/10 border border-primary/20 px-3 py-1.5 rounded-xl"
                                        >
                                            <Icons.Plus />
                                            Atur Form Input
                                        </button>
                                    </div>

                                    {/* Field Cards */}
                                    <div className="grid gap-2">
                                        {modelFields.map((field) => {
                                            const typeInfo = FIELD_TYPE_ICONS[field.field_type] || { icon: '?', color: 'text-slate-500 dark:text-slate-400 bg-slate-500/10' };
                                            return (
                                                <div
                                                    key={field.id}
                                                    className={`group bg-white dark:bg-slate-900 border rounded-xl p-4 transition-all duration-200 hover:border-border ${
                                                        field.is_active ? 'border-border' : 'border-border/50 opacity-50'
                                                    }`}
                                                >
                                                    <div className="flex items-center gap-4">
                                                        {/* Drag handle + Type icon */}
                                                        <div className="flex items-center gap-3 flex-shrink-0">
                                                            <div className="text-slate-700 cursor-grab">
                                                                <Icons.Grip />
                                                            </div>
                                                            <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-sm font-bold ${typeInfo.color}`}>
                                                                {typeInfo.icon}
                                                            </div>
                                                        </div>

                                                        {/* Field info */}
                                                        <div className="flex-1 min-w-0">
                                                            <div className="flex items-center gap-2 mb-0.5">
                                                                <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                                                                    {field.label}
                                                                </span>
                                                                {field.is_required && (
                                                                    <span className="text-red-400 text-xs">*wajib</span>
                                                                )}
                                                            </div>
                                                            <div className="flex items-center gap-3 text-xs">
                                                                <code className="text-slate-500 dark:text-slate-500 dark:text-slate-400 font-mono">{field.field_name}</code>
                                                                <span className="text-muted-foreground">•</span>
                                                                <span className="text-slate-500 dark:text-slate-500 dark:text-slate-400">{fieldTypes[field.field_type] || field.field_type}</span>
                                                                {field.default_value && (
                                                                    <>
                                                                        <span className="text-muted-foreground">•</span>
                                                                        <span className="text-slate-500 dark:text-slate-500 dark:text-slate-400">default: {field.default_value}</span>
                                                                    </>
                                                                )}
                                                            </div>
                                                        </div>

                                                        {/* Status + Actions */}
                                                        <div className="flex items-center gap-3 flex-shrink-0">
                                                            <span className="text-xs text-muted-foreground font-mono">#{field.sort_order}</span>
                                                            <span className={`w-2 h-2 rounded-full ${field.is_active ? 'bg-emerald-400' : 'bg-slate-600'}`} />
                                                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                                <button
                                                                    onClick={() => openConfigureModal(field.model_class)}
                                                                    className="p-1.5 hover:bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-500 dark:text-slate-400 hover:text-foreground rounded-lg transition-colors"
                                                                    title="Atur Semua Input"
                                                                >
                                                                    <Icons.Edit />
                                                                </button>
                                                                <button
                                                                    onClick={() => handleDeleteField(field)}
                                                                    className="p-1.5 hover:bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-500 dark:text-slate-400 hover:text-red-400 rounded-lg transition-colors"
                                                                    title="Hapus"
                                                                >
                                                                    <Icons.Trash />
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Select options preview */}
                                                    {field.field_type === 'select' && field.select_options && field.select_options.length > 0 && (
                                                        <div className="mt-3 pt-3 border-t border-border/60 flex flex-wrap gap-1.5 ml-[60px]">
                                                            {field.select_options.map((opt, i) => (
                                                                <span key={i} className="px-2 py-0.5 bg-slate-800/80 text-slate-500 dark:text-slate-400 text-xs rounded-md border border-border/40">
                                                                    {opt}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            )}

            {/* ══════════════════════════════════════════════
                TAB: SELECTIONS (Legacy)
            ══════════════════════════════════════════════ */}
            {activeTab === TABS.SELECTIONS && (
                <div className="space-y-6">
                    {/* Filter Bar */}
                    <div className="bg-white dark:bg-slate-900 border border-border rounded-2xl p-4 sm:p-6">
                        <div className="flex flex-col md:flex-row gap-4">
                            <div className="flex-1 relative">
                                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-500 dark:text-slate-400">
                                    <Icons.Search />
                                </div>
                                <input
                                    type="text"
                                    value={selSearch}
                                    onChange={(e) => setSelSearch(e.target.value)}
                                    placeholder="Cari label, value, key, group..."
                                    className="w-full pl-9 pr-4 py-2.5 bg-slate-100 dark:bg-slate-800 border border-border rounded-xl text-slate-900 dark:text-white placeholder-slate-500 text-sm focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-blue-500/30 transition-all"
                                />
                            </div>

                            <select
                                value={selGroup}
                                onChange={(e) => setSelGroup(e.target.value)}
                                className="bg-slate-100 dark:bg-slate-800 border border-border rounded-xl px-4 py-2.5 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-primary/50 min-w-[180px]"
                            >
                                <option value="">Semua Kelompok</option>
                                {selectionGroups.map((g) => (
                                    <option key={g} value={g}>{g}</option>
                                ))}
                            </select>

                            <button
                                onClick={openCreateSelModal}
                                className="btn-primary flex items-center gap-2 whitespace-nowrap"
                            >
                                <Icons.Plus />
                                New Option
                            </button>
                        </div>
                    </div>

                    {/* Options Table */}
                    <div className="bg-white dark:bg-slate-900 border border-border rounded-2xl overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-border text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-50/50 dark:bg-slate-900/50 font-['Outfit']">
                                        <th className="p-4 pl-6">Group Name</th>
                                        <th className="p-4">Key Name</th>
                                        <th className="p-4">Stored Value</th>
                                        <th className="p-4">UI Label</th>
                                        <th className="p-4 text-center">Sort Order</th>
                                        <th className="p-4">Status</th>
                                        <th className="p-4 pr-6 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/60 text-sm">
                                    {filteredSelections.length === 0 ? (
                                        <tr>
                                            <td colSpan="7" className="p-8 text-center text-slate-500 dark:text-slate-500 dark:text-slate-400">
                                                Tidak ada data pilihan konfigurasi ditemukan.
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredSelections.map((opt) => (
                                            <tr key={opt.id} className="hover:bg-muted/10 transition-colors">
                                                <td className="p-4 pl-6 font-mono text-xs text-primary">
                                                    {opt.group_name}
                                                </td>
                                                <td className="p-4 font-semibold text-slate-600 dark:text-slate-400">
                                                    {opt.key_name}
                                                </td>
                                                <td className="p-4 text-slate-700 dark:text-slate-300">
                                                    {opt.value}
                                                </td>
                                                <td className="p-4 text-slate-900 dark:text-white font-semibold">
                                                    {opt.label}
                                                </td>
                                                <td className="p-4 text-center text-slate-500 dark:text-slate-400">
                                                    {opt.sort_order}
                                                </td>
                                                <td className="p-4">
                                                    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                                                        opt.is_active ? 'text-emerald-400' : 'text-slate-500 dark:text-slate-500 dark:text-slate-400'
                                                    }`}>
                                                        <span className={`w-2 h-2 rounded-full ${
                                                            opt.is_active ? 'bg-emerald-400' : 'bg-slate-500'
                                                        }`} />
                                                        {opt.is_active ? 'Aktif' : 'Nonaktif'}
                                                    </span>
                                                </td>
                                                <td className="p-4 pr-6 text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <button
                                                            onClick={() => openEditSelModal(opt)}
                                                            className="p-1.5 hover:bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-foreground rounded-lg transition-colors"
                                                            title="Edit"
                                                        >
                                                            <Icons.Edit />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteSel(opt)}
                                                            className="p-1.5 hover:bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-red-400 rounded-lg transition-colors"
                                                            title="Hapus"
                                                        >
                                                            <Icons.Trash />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* ══════════════════════════════════════════════
                TAB: AI SETTINGS
            ══════════════════════════════════════════════ */}
            {activeTab === TABS.AI && (
                <div className="max-w-3xl mx-auto space-y-6">
                    <div className="bg-white dark:bg-slate-900 border border-border rounded-2xl p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2.5 rounded-xl bg-blue-500/10 text-primary border border-primary/20">
                                <Icons.Sparkle />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold font-['Outfit'] text-slate-900 dark:text-white">Gemini AI Configuration</h3>
                                <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm">Konfigurasi kunci API Gemini untuk mengaktifkan fitur smart-input via file upload.</p>
                            </div>
                        </div>

                        <form onSubmit={handleAiSubmit} className="space-y-4 pt-2">
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Gemini API Key</label>
                                    <input
                                        type="password"
                                        placeholder="AIzaSy..."
                                        value={aiForm.data.gemini_api_key}
                                        onChange={(e) => aiForm.setData('gemini_api_key', e.target.value)}
                                        className="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:border-primary/50"
                                    />
                                    {aiForm.errors.gemini_api_key && <div className="text-xs text-red-400 mt-1">{aiForm.errors.gemini_api_key}</div>}
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Gemini Model</label>
                                    <select
                                        value={aiForm.data.gemini_model}
                                        onChange={(e) => aiForm.setData('gemini_model', e.target.value)}
                                        className="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:border-primary/50"
                                    >
                                        <option value="gemini-1.5-flash">Gemini 1.5 Flash (Recommended - Stable Free Tier)</option>
                                        <option value="gemini-2.0-flash">Gemini 2.0 Flash</option>
                                        <option value="gemini-2.0-flash-lite">Gemini 2.0 Flash Lite</option>
                                    </select>
                                    {aiForm.errors.gemini_model && <div className="text-xs text-red-400 mt-1">{aiForm.errors.gemini_model}</div>}
                                </div>
                            </div>

                            <p className="text-[11px] text-slate-500 dark:text-slate-500 dark:text-slate-400 mt-2">
                                Kunci dan model ini digunakan secara aman di backend untuk mengekstrak data dari file atau instruksi chat Anda. 
                                <b> Gemini 1.5 Flash</b> sangat direkomendasikan karena memiliki kuota gratis yang andal. Sistem juga memiliki fitur fallback otomatis jika salah satu model mengalami kendala batas kuota.
                            </p>

                            <div className="flex items-center gap-4 pt-4 border-t border-border/60">
                                <button
                                    type="submit"
                                    disabled={aiForm.processing}
                                    className="btn-primary"
                                >
                                    {aiForm.processing ? 'Menyimpan...' : 'Simpan Pengaturan AI'}
                                </button>
                                {aiForm.recentlySuccessful && (
                                    <span className="text-xs text-emerald-400 animate-fade-in">Pengaturan AI berhasil diperbarui.</span>
                                )}
                            </div>
                        </form>
                    </div>

                    <div className="bg-slate-900/60 border border-border rounded-2xl p-6 space-y-4">
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white font-['Outfit']">💡 Cara Kerja & Panduan Fitur AI</h4>
                        <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400 list-disc list-inside">
                            <li>Setiap menu CRUD (Members, Jadwal, Lagu, Blog) akan memiliki tombol <b>Input AI</b> di samping formulir manual.</li>
                            <li>Anda dapat mengunggah file seperti spreadsheet (.xlsx, .csv), dokumen (.docx, .pdf, .txt), atau scan gambar jadwal/daftar anggota (.png, .jpg).</li>
                            <li>AI akan membaca isi dokumen, menyesuaikan dengan nama dan label field yang Anda buat di tab <b>CRUD Fields</b>, lalu mengisi form input secara otomatis.</li>
                            <li>Anda tetap bisa memeriksa hasil isi dari AI dan mengeditnya secara manual sebelum menyimpannya ke database.</li>
                        </ul>
                    </div>
                </div>
            )}

            {/* ══════════════════════════════════════════════
                MODAL: CRUD Field Config (Batch Configurator)
            ══════════════════════════════════════════════ */}
            {isFieldModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm" onClick={closeFieldModal} />

                    <div className="relative w-full max-w-5xl bg-white dark:bg-slate-900 border border-border rounded-2xl overflow-hidden shadow-2xl animate-fade-in-up max-h-[90vh] flex flex-col">
                        {/* Modal Header */}
                        <div className="flex items-center justify-between p-6 pb-4 border-b border-border">
                            <div>
                                <h3 className="text-lg font-bold font-['Outfit'] text-slate-900 dark:text-white">
                                    Atur Form Input: <span className="text-blue-405">{batchModelClass}</span>
                                </h3>
                                <p className="text-xs text-slate-500 dark:text-slate-500 dark:text-slate-400 mt-0.5">
                                    Tentukan field input, tipe, placeholder, default, dan urutan untuk form CRUD model {batchModelClass}.
                                </p>
                            </div>
                            <button
                                onClick={closeFieldModal}
                                className="p-1.5 hover:bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-foreground rounded-lg transition-colors"
                            >
                                <Icons.Close />
                            </button>
                        </div>

                        {/* Modal Body — Scrollable Table */}
                        <div className="overflow-y-auto flex-1 p-6">
                            {batchFields.length === 0 ? (
                                <div className="text-center py-12 text-slate-500 dark:text-slate-500 dark:text-slate-400 bg-slate-950/30 border border-dashed border-slate-850 rounded-2xl">
                                    Belum ada input dikonfigurasi. Klik tombol "+ Tambah Input Baru" di bawah untuk memulai.
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse min-w-[950px]">
                                        <thead>
                                            <tr className="border-b border-border text-xs font-semibold text-slate-450 uppercase tracking-wider bg-slate-950/20">
                                                <th className="py-3 px-2 w-[80px] text-center">Urutan</th>
                                                <th className="py-3 px-2 w-[180px]">Nama Field (Sistem) *</th>
                                                <th className="py-3 px-2 w-[180px]">Label UI (Tampilan) *</th>
                                                <th className="py-3 px-2 w-[160px]">Tipe Input *</th>
                                                <th className="py-3 px-2 w-[80px] text-center">Wajib</th>
                                                <th className="py-3 px-2 w-[180px]">Placeholder</th>
                                                <th className="py-3 px-2 w-[140px]">Default Value</th>
                                                <th className="py-3 px-2 w-[180px]">Opsi Select (Pisah Koma)</th>
                                                <th className="py-3 px-2 w-[70px] text-center">Aktif</th>
                                                <th className="py-3 px-2 w-[60px] text-center">Hapus</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-850 text-xs">
                                            {batchFields.map((field, idx) => (
                                                <tr key={idx} className="hover:bg-background/20">
                                                    {/* Sort order actions */}
                                                    <td className="py-3 px-2">
                                                        <div className="flex flex-col items-center gap-1">
                                                            <button
                                                                type="button"
                                                                disabled={idx === 0}
                                                                onClick={() => moveBatchFieldRow(idx, 'up')}
                                                                className="p-0.5 text-slate-500 dark:text-slate-500 dark:text-slate-400 hover:text-foreground disabled:opacity-20 disabled:hover:text-slate-500 dark:text-slate-500 dark:text-slate-400"
                                                                title="Pindahkan Ke Atas"
                                                            >
                                                                ▲
                                                            </button>
                                                            <span className="text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400">{field.sort_order}</span>
                                                            <button
                                                                type="button"
                                                                disabled={idx === batchFields.length - 1}
                                                                onClick={() => moveBatchFieldRow(idx, 'down')}
                                                                className="p-0.5 text-slate-500 dark:text-slate-500 dark:text-slate-400 hover:text-foreground disabled:opacity-20 disabled:hover:text-slate-500 dark:text-slate-500 dark:text-slate-400"
                                                                title="Pindahkan Ke Bawah"
                                                            >
                                                                ▼
                                                            </button>
                                                        </div>
                                                    </td>

                                                    {/* Field name (system) */}
                                                    <td className="py-3 px-2">
                                                        <input
                                                            type="text"
                                                            required
                                                            placeholder="e.g. email, phone"
                                                            value={field.field_name}
                                                            onChange={(e) => updateBatchFieldRow(idx, 'field_name', e.target.value)}
                                                            className="w-full px-2.5 py-1.5 bg-background border border-border rounded-lg text-slate-900 dark:text-white text-xs focus:outline-none focus:border-primary/50 font-mono"
                                                        />
                                                    </td>

                                                    {/* Label (UI text) */}
                                                    <td className="py-3 px-2">
                                                        <input
                                                            type="text"
                                                            required
                                                            placeholder="e.g. Email"
                                                            value={field.label}
                                                            onChange={(e) => updateBatchFieldRow(idx, 'label', e.target.value)}
                                                            className="w-full px-2.5 py-1.5 bg-background border border-border rounded-lg text-slate-900 dark:text-white text-xs focus:outline-none focus:border-primary/50"
                                                        />
                                                    </td>

                                                    {/* Field type select */}
                                                    <td className="py-3 px-2">
                                                        <select
                                                            value={field.field_type}
                                                            onChange={(e) => updateBatchFieldRow(idx, 'field_type', e.target.value)}
                                                            className="w-full px-2 py-1.5 bg-background border border-border rounded-lg text-slate-900 dark:text-white text-xs focus:outline-none focus:border-primary/50"
                                                        >
                                                            {Object.entries(fieldTypes).map(([typeKey, typeLabel]) => (
                                                                <option key={typeKey} value={typeKey}>
                                                                    {typeLabel.split('(')[0].trim()}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </td>

                                                    {/* Required Checkbox */}
                                                    <td className="py-3 px-2 text-center">
                                                        <input
                                                            type="checkbox"
                                                            checked={field.is_required}
                                                            onChange={(e) => updateBatchFieldRow(idx, 'is_required', e.target.checked)}
                                                            className="rounded bg-background border-border text-blue-600 focus:ring-blue-500 w-4 h-4"
                                                        />
                                                    </td>

                                                    {/* Placeholder */}
                                                    <td className="py-3 px-2">
                                                        <input
                                                            type="text"
                                                            placeholder="Placeholder..."
                                                            value={field.placeholder}
                                                            onChange={(e) => updateBatchFieldRow(idx, 'placeholder', e.target.value)}
                                                            className="w-full px-2.5 py-1.5 bg-background border border-border rounded-lg text-slate-900 dark:text-white text-xs focus:outline-none focus:border-primary/50"
                                                        />
                                                    </td>

                                                    {/* Default value */}
                                                    <td className="py-3 px-2">
                                                        <input
                                                            type="text"
                                                            placeholder="Default..."
                                                            value={field.default_value}
                                                            onChange={(e) => updateBatchFieldRow(idx, 'default_value', e.target.value)}
                                                            className="w-full px-2.5 py-1.5 bg-background border border-border rounded-lg text-slate-900 dark:text-white text-xs focus:outline-none focus:border-primary/50"
                                                        />
                                                    </td>

                                                    {/* Comma-separated options for select */}
                                                    <td className="py-3 px-2">
                                                        <input
                                                            type="text"
                                                            disabled={field.field_type !== 'select'}
                                                            placeholder="Pria, Wanita"
                                                            value={field.options_text}
                                                            onChange={(e) => updateBatchFieldRow(idx, 'options_text', e.target.value)}
                                                            className="w-full px-2.5 py-1.5 bg-background border border-border rounded-lg text-slate-900 dark:text-white text-xs focus:outline-none focus:border-primary/50 disabled:opacity-30 disabled:cursor-not-allowed"
                                                        />
                                                    </td>

                                                    {/* Active Checkbox */}
                                                    <td className="py-3 px-2 text-center">
                                                        <input
                                                            type="checkbox"
                                                            checked={field.is_active}
                                                            onChange={(e) => updateBatchFieldRow(idx, 'is_active', e.target.checked)}
                                                            className="rounded bg-background border-border text-blue-600 focus:ring-blue-500 w-4 h-4"
                                                        />
                                                    </td>

                                                    {/* Delete Action */}
                                                    <td className="py-3 px-2 text-center">
                                                        <button
                                                            type="button"
                                                            onClick={() => removeBatchFieldRow(idx)}
                                                            className="p-1.5 hover:bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-500 dark:text-slate-400 hover:text-red-400 rounded-lg transition-colors"
                                                            title="Hapus Baris"
                                                        >
                                                            <Icons.Trash />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            <div className="mt-4">
                                <button
                                    type="button"
                                    onClick={addBatchFieldRow}
                                    className="px-4 py-2 bg-slate-800/80 border border-border hover:bg-slate-100 dark:bg-slate-800 hover:border-slate-500 text-slate-700 dark:text-slate-300 hover:text-foreground rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5"
                                >
                                    <Icons.Plus />
                                    Tambah Input Baru
                                </button>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="flex justify-between items-center p-6 border-t border-border bg-slate-900/60">
                            <span className="text-[11px] text-slate-500 dark:text-slate-500 dark:text-slate-400 italic">
                                * Tips: Nama field harus diawali huruf dan hanya berisi huruf kecil/angka/garis bawah (contoh: status_keaktifan).
                            </span>
                            <div className="flex gap-3">
                                <button
                                    type="button"
                                    onClick={closeFieldModal}
                                    className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-foreground rounded-xl text-sm transition-colors"
                                >
                                    Batal
                                </button>
                                <button
                                    type="button"
                                    onClick={handleBatchSubmit}
                                    className="btn-primary"
                                >
                                    Simpan Semua
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ══════════════════════════════════════════════
                MODAL: Legacy Selection Config
            ══════════════════════════════════════════════ */}
            {isSelModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={closeSelModal} />

                    <div className="relative w-full max-w-md bg-white dark:bg-slate-900 border border-border rounded-2xl overflow-hidden shadow-2xl p-6 animate-fade-in-up">
                        <h3 className="text-lg font-bold font-['Outfit'] text-slate-900 dark:text-white mb-6">
                            {editingSel ? 'Edit Pilihan Konfigurasi' : 'Tambah Pilihan Baru'}
                        </h3>

                        <form onSubmit={handleSelSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Group Name</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. blog_category"
                                    value={selForm.data.group_name}
                                    onChange={(e) => selForm.setData('group_name', e.target.value)}
                                    className="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:border-primary/50 font-mono"
                                />
                                {selForm.errors.group_name && <div className="text-xs text-red-400 mt-1">{selForm.errors.group_name}</div>}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Key Name</label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="e.g. ibadah_padang"
                                        value={selForm.data.key_name}
                                        onChange={(e) => selForm.setData('key_name', e.target.value)}
                                        className="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:border-primary/50 font-mono"
                                    />
                                    {selForm.errors.key_name && <div className="text-xs text-red-400 mt-1">{selForm.errors.key_name}</div>}
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Stored Value</label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="e.g. Ibadah Padang"
                                        value={selForm.data.value}
                                        onChange={(e) => selForm.setData('value', e.target.value)}
                                        className="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:border-primary/50"
                                    />
                                    {selForm.errors.value && <div className="text-xs text-red-400 mt-1">{selForm.errors.value}</div>}
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">UI Label</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="Label yang tampil di layar..."
                                    value={selForm.data.label}
                                    onChange={(e) => selForm.setData('label', e.target.value)}
                                    className="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:border-primary/50"
                                />
                                {selForm.errors.label && <div className="text-xs text-red-400 mt-1">{selForm.errors.label}</div>}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Sort Order</label>
                                    <input
                                        type="number"
                                        required
                                        min="0"
                                        value={selForm.data.sort_order}
                                        onChange={(e) => selForm.setData('sort_order', parseInt(e.target.value) || 0)}
                                        className="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:border-primary/50"
                                    />
                                    {selForm.errors.sort_order && <div className="text-xs text-red-400 mt-1">{selForm.errors.sort_order}</div>}
                                </div>

                                <div className="flex flex-col justify-end pb-1.5">
                                    <label className="flex items-center gap-2 cursor-pointer py-2 text-sm text-slate-600 dark:text-slate-400 hover:text-foreground transition-colors">
                                        <input
                                            type="checkbox"
                                            checked={selForm.data.is_active}
                                            onChange={(e) => selForm.setData('is_active', e.target.checked)}
                                            className="rounded bg-background border-border text-blue-600 focus:ring-blue-500"
                                        />
                                        Opsi Aktif
                                    </label>
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t border-border mt-6">
                                <button
                                    type="button"
                                    onClick={closeSelModal}
                                    className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-foreground rounded-xl text-sm transition-colors"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={selForm.processing}
                                    className="btn-primary"
                                >
                                    {selForm.processing ? 'Menyimpan...' : 'Simpan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </DeveloperLayout>
    );
}
