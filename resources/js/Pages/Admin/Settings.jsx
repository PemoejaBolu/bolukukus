import DeveloperLayout from '@/Layouts/DeveloperLayout';
import { Head, useForm, usePage } from '@inertiajs/react';

export default function Settings({ theme }) {
    const user = usePage().props.auth.user;
    const isDeveloper = user?.roles?.includes('developer');

    const profileForm = useForm({
        name: user.name,
        email: user.email,
        theme_preference: theme || 'system',
    });

    // Password form
    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const handleProfileSubmit = (e) => {
        e.preventDefault();
        profileForm.patch(route('settings.profile'), {
            preserveScroll: true,
            onSuccess: () => {
                // Also update localStorage theme setting
                localStorage.setItem('theme_preference', profileForm.data.theme_preference);
                applyTheme(profileForm.data.theme_preference);
            }
        });
    };

    const handlePasswordSubmit = (e) => {
        e.preventDefault();
        passwordForm.put(route('settings.password'), {
            preserveScroll: true,
            onSuccess: () => passwordForm.reset(),
        });
    };

    const applyTheme = (themePref) => {
        if (themePref === 'dark' || (themePref === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    };

    const handleThemeToggle = (selectedTheme) => {
        profileForm.setData('theme_preference', selectedTheme);
        // Instant client-side feedback
        localStorage.setItem('theme_preference', selectedTheme);
        applyTheme(selectedTheme);
        
        // Also save to backend
        axios.post(route('settings.theme'), { theme_preference: selectedTheme })
            .catch(err => console.error('Failed to sync theme preference to database:', err));
    };

    return (
        <DeveloperLayout header="Account & System Settings">
            <Head title="Developer Settings" />

            <div className="max-w-4xl mx-auto space-y-8">
                {/* Theme Selection */}
                <div className="bg-white dark:bg-slate-900 border border-border rounded-2xl p-6">
                    <h3 className="text-lg font-bold font-['Outfit'] text-slate-900 dark:text-white mb-2">Color Theme Mode</h3>
                    <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mb-6">Pilih mode tampilan dashboard dan halaman aplikasi persekutuan.</p>
                    
                    <div className="grid grid-cols-3 gap-4">
                        {[
                            {
                                key: 'light',
                                label: 'Light Mode',
                                icon: (
                                    <svg className="w-6 h-6 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 9H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
                                    </svg>
                                )
                            },
                            {
                                key: 'dark',
                                label: 'Dark Mode',
                                icon: (
                                    <svg className="w-6 h-6 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                                    </svg>
                                )
                            },
                            {
                                key: 'system',
                                label: 'System Defaults',
                                icon: (
                                    <svg className="w-6 h-6 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                    </svg>
                                )
                            }
                        ].map((item) => (
                            <button
                                key={item.key}
                                type="button"
                                onClick={() => handleThemeToggle(item.key)}
                                className={`flex flex-col items-center justify-center p-5 rounded-2xl border transition-all ${
                                    profileForm.data.theme_preference === item.key
                                        ? 'bg-blue-600/10 text-primary border-primary/50 shadow-lg shadow-blue-500/5'
                                        : 'bg-slate-800/40 text-slate-500 dark:text-slate-400 border-border hover:bg-slate-100 dark:bg-slate-800 hover:text-slate-800 dark:text-slate-200'
                                }`}
                            >
                                {item.icon}
                                <span className="text-sm font-semibold font-['Outfit']">{item.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Profile Information */}
                <div className="bg-white dark:bg-slate-900 border border-border rounded-2xl p-6">
                    <h3 className="text-lg font-bold font-['Outfit'] text-slate-900 dark:text-white mb-2">Profil Pengembang</h3>
                    <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mb-6">Perbarui nama dan alamat email terdaftar Anda.</p>

                    <form onSubmit={handleProfileSubmit} className="space-y-4 max-w-xl">
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Nama Lengkap</label>
                            <input
                                type="text"
                                required
                                value={profileForm.data.name}
                                onChange={(e) => profileForm.setData('name', e.target.value)}
                                className="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:border-primary/50"
                            />
                            {profileForm.errors.name && <div className="text-xs text-red-400 mt-1">{profileForm.errors.name}</div>}
                        </div>

                        {isDeveloper && (
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Alamat Email</label>
                                <input
                                    type="email"
                                    required
                                    value={profileForm.data.email}
                                    onChange={(e) => profileForm.setData('email', e.target.value)}
                                    className="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:border-primary/50"
                                />
                                {profileForm.errors.email && <div className="text-xs text-red-400 mt-1">{profileForm.errors.email}</div>}
                            </div>
                        )}

                        <div className="flex items-center gap-4 pt-4">
                            <button
                                type="submit"
                                disabled={profileForm.processing}
                                className="btn-primary"
                            >
                                {profileForm.processing ? 'Menyimpan...' : 'Simpan Profil'}
                            </button>
                            {profileForm.recentlySuccessful && (
                                <span className="text-xs text-emerald-400 animate-fade-in">Profil berhasil disimpan.</span>
                            )}
                        </div>
                    </form>
                </div>

                {isDeveloper && (
                    <div className="bg-white dark:bg-slate-900 border border-border rounded-2xl p-6">
                        <h3 className="text-lg font-bold font-['Outfit'] text-slate-900 dark:text-white mb-2">Ubah Kata Sandi</h3>
                        <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mb-6">Amankan akun Anda dengan menggunakan kata sandi yang kuat.</p>

                        <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-xl">
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Kata Sandi Saat Ini</label>
                                <input
                                    type="password"
                                    required
                                    value={passwordForm.data.current_password}
                                    onChange={(e) => passwordForm.setData('current_password', e.target.value)}
                                    className="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:border-primary/50"
                                />
                                {passwordForm.errors.current_password && <div className="text-xs text-red-400 mt-1">{passwordForm.errors.current_password}</div>}
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Kata Sandi Baru</label>
                                <input
                                    type="password"
                                    required
                                    value={passwordForm.data.password}
                                    onChange={(e) => passwordForm.setData('password', e.target.value)}
                                    className="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:border-primary/50"
                                />
                                {passwordForm.errors.password && <div className="text-xs text-red-400 mt-1">{passwordForm.errors.password}</div>}
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Konfirmasi Kata Sandi Baru</label>
                                <input
                                    type="password"
                                    required
                                    value={passwordForm.data.password_confirmation}
                                    onChange={(e) => passwordForm.setData('password_confirmation', e.target.value)}
                                    className="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:border-primary/50"
                                />
                                {passwordForm.errors.password_confirmation && <div className="text-xs text-red-400 mt-1">{passwordForm.errors.password_confirmation}</div>}
                            </div>

                            <div className="flex items-center gap-4 pt-4">
                                <button
                                    type="submit"
                                    disabled={passwordForm.processing}
                                    className="btn-primary"
                                >
                                    {passwordForm.processing ? 'Menyimpan...' : 'Perbarui Kata Sandi'}
                                </button>
                                {passwordForm.recentlySuccessful && (
                                    <span className="text-xs text-emerald-400 animate-fade-in">Kata sandi berhasil diperbarui.</span>
                                )}
                            </div>
                        </form>
                    </div>
                )}
            </div>
        </DeveloperLayout>
    );
}
