import { useState, useRef } from 'react';
import { Upload, FileText, X, Loader2, Check, ArrowLeft, AlertCircle } from 'lucide-react';

export default function ImportCsvModal({ model, modelClass, fieldConfigs, onClose, onSuccess }) {
    const [step, setStep] = useState(1);
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [headers, setHeaders] = useState([]);
    const [sample, setSample] = useState([]);
    const [totalRows, setTotalRows] = useState(0);
    const [mapping, setMapping] = useState({});
    const [importResult, setImportResult] = useState(null);
    const fileInputRef = useRef(null);

    const acceptedTypes = '.csv,.xlsx,.xls,.txt';

    const getRoute = (name) => `/admin/crud/${model}/import/${name}`;

    const handleFileSelect = (e) => {
        const f = e.target.files[0];
        if (f) {
            setFile(f);
            setError('');
        }
    };

    const handleUpload = async () => {
        if (!file) {
            setError('Pilih file terlebih dahulu.');
            return;
        }

        setLoading(true);
        setError('');

        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await fetch(getRoute('parse'), {
                method: 'POST',
                headers: { 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content },
                body: formData,
            });

            const result = await res.json();

            if (!res.ok) {
                throw new Error(result.message || 'Gagal membaca file.');
            }

            setHeaders(result.headers || []);
            setSample(result.sample || []);
            setTotalRows(result.total_rows || 0);

            const initialMapping = {};
            (result.field_configs || []).forEach((f) => {
                const match = result.headers.find((h) =>
                    h.toLowerCase().trim() === f.label.toLowerCase().trim() ||
                    h.toLowerCase().trim() === f.field_name.toLowerCase().trim()
                );
                initialMapping[f.field_name] = match || '';
            });
            setMapping(initialMapping);

            setStep(2);
        } catch (err) {
            setError(err.message || 'Terjadi kesalahan.');
        } finally {
            setLoading(false);
        }
    };

    const handleMappingChange = (fieldName, value) => {
        setMapping((prev) => ({ ...prev, [fieldName]: value }));
    };

    const handleImportAll = async () => {
        setLoading(true);
        setError('');

        try {
            const res = await fetch(getRoute('save'), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                },
                body: JSON.stringify({ mapping }),
            });

            const result = await res.json();
            if (!res.ok) throw new Error(result.message || 'Gagal menyimpan data.');

            setImportResult(result);
            setStep(3);
            if (onSuccess) onSuccess();
        } catch (err) {
            setError(err.message || 'Terjadi kesalahan.');
        } finally {
            setLoading(false);
        }
    };

    const getFieldLabel = (fieldName) => {
        const f = fieldConfigs.find((c) => c.field_name === fieldName);
        return f ? f.label : fieldName;
    };

    const resetForm = () => {
        setStep(1);
        setFile(null);
        setHeaders([]);
        setSample([]);
        setMapping({});
        setImportResult(null);
        setError('');
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => { if (!loading) { resetForm(); onClose(); } }} />
            <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-background border border-border rounded-2xl shadow-2xl p-6 animate-fade-in-up">
                {/* Header */}
                <div className="flex items-center justify-between mb-6 border-b border-border pb-3">
                    <div className="flex items-center gap-3">
                        {step > 1 && step < 3 && (
                            <button onClick={() => { if (!loading) setStep(step - 1); }} className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
                                <ArrowLeft className="h-5 w-5" />
                            </button>
                        )}
                        <h3 className="text-lg font-bold font-['Outfit'] text-foreground">
                            {step === 1 && 'Import Excel / CSV'}
                            {step === 2 && 'Mapping Kolom'}
                            {step === 3 && 'Hasil Import'}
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
                            Unggah file <strong>.xlsx</strong>, <strong>.xls</strong>, atau <strong>.csv</strong> untuk mengimpor data anggota.
                            File harus memiliki baris pertama sebagai header (nama kolom).
                        </p>

                        <div
                            onClick={() => fileInputRef.current?.click()}
                            className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted/30 p-10 cursor-pointer hover:border-primary/50 hover:bg-muted/50 transition-all"
                        >
                            <Upload className="h-10 w-10 text-muted-foreground mb-3" />
                            <p className="text-sm text-foreground font-medium">Klik untuk upload</p>
                            <p className="text-xs text-muted-foreground mt-1">{acceptedTypes}</p>
                            <input ref={fileInputRef} type="file" accept={acceptedTypes} onChange={handleFileSelect} className="hidden" />
                        </div>

                        {file && (
                            <div className="mt-4 flex items-center gap-3 rounded-lg bg-muted/50 border border-border px-4 py-3">
                                <FileText className="h-5 w-5 text-primary flex-shrink-0" />
                                <span className="text-sm text-foreground truncate flex-1">{file.name}</span>
                                <span className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(0)} KB</span>
                                {!loading && (
                                    <button onClick={() => { setFile(null); if (fileInputRef.current) fileInputRef.current.value = ''; }} className="text-muted-foreground hover:text-destructive">
                                        <X className="h-4 w-4" />
                                    </button>
                                )}
                            </div>
                        )}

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
                                {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Memproses...</> : 'Lanjutkan'}
                            </button>
                        </div>
                    </div>
                )}

                {/* Step 2: Mapping */}
                {step === 2 && (
                    <div>
                        <p className="text-sm text-muted-foreground mb-4">
                            Tentukan kolom mana di file Excel/CSV yang sesuai dengan field data anggota.
                            Total <strong className="text-foreground">{totalRows}</strong> data akan diimpor.
                        </p>

                        <div className="overflow-x-auto mb-6">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-border text-xs font-semibold text-muted-foreground bg-muted/50">
                                        <th className="p-3 px-4 whitespace-nowrap">Field Anggota</th>
                                        <th className="p-3 px-4 whitespace-nowrap">Kolom File</th>
                                        <th className="p-3 px-4 whitespace-nowrap">Contoh Data</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/60 text-sm">
                                    {fieldConfigs.map((field) => (
                                        <tr key={field.field_name} className="hover:bg-muted/30 transition-colors">
                                            <td className="p-3 px-4 whitespace-nowrap font-medium text-foreground">
                                                {field.label}
                                                <span className="block text-[10px] text-muted-foreground">{field.field_type}</span>
                                            </td>
                                            <td className="p-3 px-4">
                                                <select
                                                    value={mapping[field.field_name] || ''}
                                                    onChange={(e) => handleMappingChange(field.field_name, e.target.value)}
                                                    className="w-full max-w-[220px] px-3 py-2 bg-background border border-border rounded-xl text-foreground text-sm focus:outline-none focus:border-primary/50"
                                                >
                                                    <option value="">-- Abaikan --</option>
                                                    {headers.map((h, i) => (
                                                        <option key={i} value={h}>{h}</option>
                                                    ))}
                                                </select>
                                            </td>
                                            <td className="p-3 px-4 text-muted-foreground text-xs">
                                                {mapping[field.field_name] && sample.length > 0
                                                    ? (sample[0][mapping[field.field_name]] || <span className="italic">(kosong)</span>)
                                                    : <span className="italic">-</span>
                                                }
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Preview */}
                        {sample.length > 0 && (
                            <div className="mb-6">
                                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Preview ({Math.min(sample.length, 5)} baris pertama)</h4>
                                <div className="overflow-x-auto border border-border rounded-xl">
                                    <table className="w-full text-left border-collapse text-xs">
                                        <thead>
                                            <tr className="bg-muted/50 border-b border-border">
                                                {headers.map((h, i) => (
                                                    <th key={i} className="p-2 px-3 whitespace-nowrap font-semibold text-muted-foreground">{h}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-border/60">
                                            {sample.map((row, ri) => (
                                                <tr key={ri} className="hover:bg-muted/30">
                                                    {headers.map((h, ci) => (
                                                        <td key={ci} className="p-2 px-3 whitespace-nowrap text-foreground">{row[h] || ''}</td>
                                                    ))}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {error && (
                            <div className="mb-4 rounded-lg bg-destructive/10 border border-destructive/20 px-3 py-2 text-xs text-destructive flex items-center gap-2">
                                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                                {error}
                            </div>
                        )}

                        <div className="flex justify-end gap-3 pt-4 border-t border-border">
                            <button type="button" onClick={() => setStep(1)} disabled={loading} className="px-4 py-2 bg-secondary text-secondary-foreground hover:bg-muted rounded-xl text-sm transition-colors disabled:opacity-50">
                                Kembali
                            </button>
                            <button type="button" onClick={handleImportAll} disabled={loading} className="btn-primary">
                                {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Mengimpor...</> : `Impor ${totalRows} Data`}
                            </button>
                        </div>
                    </div>
                )}

                {/* Step 3: Result */}
                {step === 3 && importResult && (
                    <div>
                        <div className="flex flex-col items-center justify-center py-8">
                            <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center mb-4">
                                <Check className="h-8 w-8 text-emerald-500" />
                            </div>
                            <h4 className="text-lg font-bold text-foreground">Import Selesai!</h4>
                            <p className="text-sm text-muted-foreground mt-1">
                                {importResult.imported} dari {importResult.total} data berhasil diimpor.
                            </p>
                        </div>

                        {importResult.errors?.length > 0 && (
                            <div className="mb-4">
                                <h4 className="text-xs font-semibold text-destructive uppercase tracking-wider mb-2">Error ({importResult.errors.length})</h4>
                                <div className="space-y-1">
                                    {importResult.errors.map((err, i) => (
                                        <div key={i} className="rounded-lg bg-destructive/10 border border-destructive/20 px-3 py-2 text-xs text-destructive">
                                            Baris {err.row}: {err.message}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="flex justify-end gap-3 pt-4 border-t border-border">
                            <button type="button" onClick={() => { resetForm(); onClose(); }} className="btn-primary">
                                Selesai
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
