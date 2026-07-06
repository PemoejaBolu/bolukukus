import { useState, useRef } from 'react';
import { Upload, Image as ImageIcon, X, Loader2, Check, ArrowRight, AlertCircle, Copy } from 'lucide-react';

export default function OcrModal({ model, onClose, onSuccess }) {
    const [step, setStep] = useState(1);
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [extractedText, setExtractedText] = useState('');
    const [copied, setCopied] = useState(false);
    const fileInputRef = useRef(null);

    const acceptedTypes = '.jpg,.jpeg,.png,.webp';

    const handleFileSelect = (e) => {
        const f = e.target.files[0];
        if (f) {
            setFile(f);
            setPreview(URL.createObjectURL(f));
            setError('');
        }
    };

    const handleUpload = async () => {
        if (!file) {
            setError('Pilih gambar terlebih dahulu.');
            return;
        }

        setLoading(true);
        setError('');

        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await fetch(`/admin/crud/${model}/import/ocr`, {
                method: 'POST',
                headers: { 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content },
                body: formData,
            });

            const result = await res.json();

            if (!res.ok) {
                throw new Error(result.message || 'Gagal memproses gambar OCR.');
            }

            setExtractedText(result.text || '');
            setStep(2);
        } catch (err) {
            setError(err.message || 'Terjadi kesalahan saat menghubungi server OCR.');
        } finally {
            setLoading(false);
        }
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(extractedText);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleUseData = () => {
        if (onSuccess) {
            onSuccess(extractedText);
        }
        onClose();
    };

    const resetForm = () => {
        setStep(1);
        setFile(null);
        setPreview('');
        setExtractedText('');
        setError('');
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => { if (!loading) { resetForm(); onClose(); } }} />
            <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-background border border-border rounded-2xl shadow-2xl p-6 animate-fade-in-up">
                {/* Header */}
                <div className="flex items-center justify-between mb-6 border-b border-border pb-3">
                    <div className="flex items-center gap-3">
                        <h3 className="text-lg font-bold font-['Outfit'] text-foreground flex items-center gap-2">
                            <ImageIcon className="w-5 h-5 text-primary" />
                            {step === 1 ? 'OCR: Ekstrak Teks dari Gambar' : 'Hasil OCR'}
                        </h3>
                    </div>
                    <button onClick={() => { if (!loading) { resetForm(); onClose(); } }} className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Step 1: Upload */}
                {step === 1 && (
                    <div>
                        <p className="text-sm text-muted-foreground mb-6">
                            Unggah gambar (foto KTP, screenshot jadwal, atau lirik lagu) untuk mengekstrak teksnya secara otomatis menggunakan AI (Tesseract OCR).
                        </p>

                        <div
                            onClick={() => fileInputRef.current?.click()}
                            className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted/30 p-10 cursor-pointer hover:border-primary/50 hover:bg-muted/50 transition-all"
                        >
                            {preview ? (
                                <img src={preview} alt="Preview" className="max-h-[200px] rounded-lg mb-3 object-contain" />
                            ) : (
                                <Upload className="h-10 w-10 text-muted-foreground mb-3" />
                            )}
                            <p className="text-sm text-foreground font-medium">{preview ? 'Klik untuk mengganti gambar' : 'Klik untuk upload gambar'}</p>
                            <p className="text-xs text-muted-foreground mt-1">{acceptedTypes}</p>
                            <input ref={fileInputRef} type="file" accept={acceptedTypes} onChange={handleFileSelect} className="hidden" />
                        </div>

                        {error && (
                            <div className="mt-3 rounded-lg bg-destructive/10 border border-destructive/20 px-3 py-2 text-xs text-destructive flex items-center gap-2">
                                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                                {error}
                            </div>
                        )}

                        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-border">
                            <button type="button" onClick={() => { resetForm(); onClose(); }} disabled={loading} className="px-4 py-2 bg-secondary text-secondary-foreground hover:bg-muted rounded-xl text-sm transition-colors disabled:opacity-50">
                                Batal
                            </button>
                            <button type="button" onClick={handleUpload} disabled={loading || !file} className="btn-primary">
                                {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Memproses OCR...</> : 'Ekstrak Teks'}
                            </button>
                        </div>
                    </div>
                )}

                {/* Step 2: Result */}
                {step === 2 && (
                    <div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                            <div>
                                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Gambar Asli</h4>
                                <div className="rounded-xl border border-border bg-muted/30 p-2 h-full flex items-center justify-center min-h-[200px]">
                                    <img src={preview} alt="Original" className="max-h-[250px] object-contain rounded-lg" />
                                </div>
                            </div>
                            <div>
                                <div className="flex justify-between items-center mb-2">
                                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Teks Terekstrak</h4>
                                    <button onClick={handleCopy} className="text-xs flex items-center gap-1 text-primary hover:text-primary/80 transition-colors">
                                        {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                                        {copied ? 'Tersalin!' : 'Salin'}
                                    </button>
                                </div>
                                <textarea
                                    className="w-full h-[250px] px-3 py-2 bg-background border border-border rounded-xl text-foreground text-sm focus:outline-none focus:border-primary/50 resize-none font-mono"
                                    value={extractedText}
                                    onChange={(e) => setExtractedText(e.target.value)}
                                    placeholder="Tidak ada teks yang berhasil diekstrak..."
                                ></textarea>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 pt-4 border-t border-border">
                            <button type="button" onClick={() => setStep(1)} className="px-4 py-2 bg-secondary text-secondary-foreground hover:bg-muted rounded-xl text-sm transition-colors">
                                Ulangi
                            </button>
                            <button type="button" onClick={handleUseData} className="btn-primary flex items-center gap-2">
                                Gunakan Data <ArrowRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
