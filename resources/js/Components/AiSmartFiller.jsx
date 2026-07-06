import { useState, useRef } from 'react';
import { Upload, Sparkles, X, FileText, Loader2, Check, EyeOff } from 'lucide-react';

export default function AiSmartFiller({ modelClass, onDataExtracted, fieldConfigs = [] }) {
    const [isOpen, setIsOpen] = useState(false);
    const [files, setFiles] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [previewData, setPreviewData] = useState(null);
    const fileInputRef = useRef(null);

    const acceptedTypes = '.xlsx,.xls,.csv,.docx,.pdf,.txt,.png,.jpg,.jpeg';

    const handleFileSelect = (e) => {
        const selected = Array.from(e.target.files);
        setFiles(prev => [...prev, ...selected]);
        setError('');
        setPreviewData(null);
    };

    const removeFile = (index) => {
        setFiles(prev => prev.filter((_, i) => i !== index));
    };

    const handleUpload = async () => {
        if (files.length === 0) {
            setError('Pilih file terlebih dahulu.');
            return;
        }

        setLoading(true);
        setError('');
        setPreviewData(null);

        const formData = new FormData();
        formData.append('model_class', modelClass);
        files.forEach(file => formData.append('files[]', file));

        try {
            const response = await fetch('/admin/options/ai-extract', {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                },
                body: formData,
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Gagal memproses file.');
            }

            if (result.data) {
                setPreviewData(result.data);
            }
        } catch (err) {
            setError(err.message || 'Terjadi kesalahan saat memproses file.');
        } finally {
            setLoading(false);
        }
    };

    const handleApply = () => {
        if (previewData) {
            onDataExtracted(previewData);
        }
        setFiles([]);
        setPreviewData(null);
        setIsOpen(false);
    };

    const handleCancel = () => {
        setPreviewData(null);
    };

    const closeModal = () => {
        if (!loading) {
            setIsOpen(false);
            setPreviewData(null);
            setFiles([]);
            setError('');
        }
    };

    const getFieldLabel = (key) => {
        const field = fieldConfigs.find(f => f.field_name === key);
        return field ? field.label : key;
    };

    const formatPreviewValue = (key, value) => {
        const field = fieldConfigs.find(f => f.field_name === key);
        if (!field || value === null || value === undefined || value === '') return null;

        if (field.field_type === 'boolean') {
            return value ? 'Ya' : 'Tidak';
        }

        if (field.field_type === 'long_text' && typeof value === 'string') {
            return value.length > 100 ? value.substring(0, 100) + '...' : value;
        }

        return String(value);
    };

    return (
        <>
            {/* Preview Panel */}
            {previewData && !isOpen && (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                            <Check className="h-4 w-4" />
                            Data Siap Diterapkan
                        </div>
                        <button
                            onClick={() => setPreviewData(null)}
                            className="p-1 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-slate-800 transition-colors"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                    <div className="space-y-1.5 text-xs">
                        {Object.entries(previewData).map(([key, value]) => {
                            const display = formatPreviewValue(key, value);
                            if (display === null) return null;
                            return (
                                <div key={key} className="flex gap-2">
                                    <span className="text-slate-500 dark:text-slate-400 font-medium min-w-[100px]">{getFieldLabel(key)}:</span>
                                    <span className="text-slate-800 dark:text-slate-200">{display}</span>
                                </div>
                            );
                        })}
                    </div>
                    <div className="flex gap-2 mt-3">
                        <button
                            onClick={handleApply}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg transition-colors"
                        >
                            Terapkan ke Form
                        </button>
                        <button
                            onClick={() => setPreviewData(null)}
                            className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-300 text-xs font-semibold rounded-lg transition-colors"
                        >
                            Batal
                        </button>
                    </div>
                </div>
            )}

            {/* Trigger Button */}
            <button
                type="button"
                onClick={() => setIsOpen(true)}
                className="w-full flex items-center gap-3 rounded-xl border-2 border-dashed border-blue-500/30 bg-blue-500/5 p-4 text-left text-sm text-blue-400 hover:border-blue-500/50 hover:bg-blue-500/10 transition-all"
            >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10">
                    <Sparkles className="h-5 w-5" />
                </div>
                <div>
                    <div className="font-semibold">Isi Cerdas dengan AI</div>
                    <div className="text-xs text-blue-400/70 mt-0.5">Upload file spreadsheet, dokumen, atau gambar</div>
                </div>
            </button>

            {/* Modal */}
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={closeModal} />
                    <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 animate-fade-in-up">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
                                    <Sparkles className="h-5 w-5" />
                                </div>
                                <h3 className="text-lg font-bold font-['Outfit'] text-white">AI Smart Filler</h3>
                            </div>
                            <button onClick={closeModal} className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-slate-800 transition-colors">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {!previewData ? (
                            <>
                                <p className="text-xs text-slate-400 mb-6">
                                    Unggah file spreadsheet (.xlsx, .csv), dokumen (.docx, .pdf, .txt), atau scan gambar (.png, .jpg).
                                    AI akan mengekstrak data dan mengisi form <strong className="text-white">{modelClass}</strong> secara otomatis.
                                </p>

                                {/* Drop zone */}
                                <div
                                    onClick={() => fileInputRef.current?.click()}
                                    className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-700 bg-slate-800/30 p-8 cursor-pointer hover:border-blue-500/50 hover:bg-slate-800/50 transition-all"
                                >
                                    <Upload className="h-8 w-8 text-slate-500 mb-3" />
                                    <p className="text-sm text-slate-400 font-medium">Klik untuk upload atau drag & drop</p>
                                    <p className="text-xs text-slate-600 mt-1">{acceptedTypes}</p>
                                    <input ref={fileInputRef} type="file" multiple accept={acceptedTypes} onChange={handleFileSelect} className="hidden" />
                                </div>

                                {/* File list */}
                                {files.length > 0 && (
                                    <div className="mt-4 space-y-2">
                                        {files.map((file, idx) => (
                                            <div key={idx} className="flex items-center gap-3 rounded-lg bg-slate-800/50 border border-slate-700/60 px-3 py-2">
                                                <FileText className="h-4 w-4 text-blue-400 flex-shrink-0" />
                                                <span className="text-sm text-slate-300 truncate flex-1">{file.name}</span>
                                                <span className="text-xs text-slate-500">{(file.size / 1024).toFixed(0)} KB</span>
                                                {!loading && (
                                                    <button onClick={() => removeFile(idx)} className="text-slate-500 hover:text-red-400">
                                                        <X className="h-4 w-4" />
                                                    </button>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* Error */}
                                {error && (
                                    <div className="mt-3 rounded-lg bg-red-500/10 border border-red-500/20 px-3 py-2 text-xs text-red-400">
                                        {error}
                                    </div>
                                )}

                                {/* Action */}
                                <div className="mt-6 flex justify-end gap-3">
                                    <button type="button" onClick={closeModal} disabled={loading} className="px-4 py-2 bg-slate-800 text-slate-300 hover:text-white rounded-xl text-sm transition-colors disabled:opacity-50">
                                        Batal
                                    </button>
                                    <button type="button" onClick={handleUpload} disabled={loading || files.length === 0} className="btn-primary">
                                        {loading ? (
                                            <><Loader2 className="h-4 w-4 animate-spin" /> Memproses...</>
                                        ) : (
                                            <><Sparkles className="h-4 w-4" /> Ekstrak Data</>
                                        )}
                                    </button>
                                </div>
                            </>
                        ) : (
                            /* Preview */
                            <div>
                                <div className="flex items-center gap-2 mb-4 text-sm font-semibold text-emerald-400">
                                    <Check className="h-4 w-4" />
                                    Data Berhasil Diekstrak
                                </div>
                                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                                    {Object.entries(previewData).map(([key, value]) => {
                                        const display = formatPreviewValue(key, value);
                                        if (display === null) return null;
                                        return (
                                            <div key={key} className="flex items-start gap-3 rounded-lg bg-slate-800/50 border border-slate-700/60 px-3 py-2">
                                                <span className="text-xs font-semibold text-slate-400 min-w-[100px] pt-0.5">{getFieldLabel(key)}</span>
                                                <span className="text-sm text-slate-200">{display}</span>
                                            </div>
                                        );
                                    })}
                                </div>
                                <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-800">
                                    <button type="button" onClick={handleCancel} className="px-4 py-2 bg-slate-800 text-slate-300 hover:text-white rounded-xl text-sm transition-colors">
                                        Batal
                                    </button>
                                    <button type="button" onClick={handleApply} className="btn-primary">
                                        <Check className="h-4 w-4" />
                                        Terapkan ke Form
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </>
    );
}
