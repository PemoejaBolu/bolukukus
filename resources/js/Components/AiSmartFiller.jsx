import { useState, useRef } from 'react';
import { Upload, Sparkles, X, FileText, Loader2 } from 'lucide-react';

export default function AiSmartFiller({ modelClass, onDataExtracted }) {
    const [isOpen, setIsOpen] = useState(false);
    const [files, setFiles] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const fileInputRef = useRef(null);

    const acceptedTypes = '.xlsx,.xls,.csv,.docx,.pdf,.txt,.png,.jpg,.jpeg';

    const handleFileSelect = (e) => {
        const selected = Array.from(e.target.files);
        setFiles(prev => [...prev, ...selected]);
        setError('');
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
                onDataExtracted(result.data);
            }

            setFiles([]);
            setIsOpen(false);
        } catch (err) {
            setError(err.message || 'Terjadi kesalahan saat memproses file.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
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
                    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={() => { if (!loading) setIsOpen(false); }} />
                    <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 animate-fade-in-up">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
                                    <Sparkles className="h-5 w-5" />
                                </div>
                                <h3 className="text-lg font-bold font-['Outfit'] text-white">AI Smart Filler</h3>
                            </div>
                            <button
                                onClick={() => { if (!loading) setIsOpen(false); }}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-slate-800 transition-colors"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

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
                            <input
                                ref={fileInputRef}
                                type="file"
                                multiple
                                accept={acceptedTypes}
                                onChange={handleFileSelect}
                                className="hidden"
                            />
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
                            <button
                                type="button"
                                onClick={() => setIsOpen(false)}
                                disabled={loading}
                                className="px-4 py-2 bg-slate-800 text-slate-300 hover:text-white rounded-xl text-sm transition-colors disabled:opacity-50"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={handleUpload}
                                disabled={loading || files.length === 0}
                                className="btn-primary"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        Memproses...
                                    </>
                                ) : (
                                    <>
                                        <Sparkles className="h-4 w-4" />
                                        Ekstrak Data
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
