import React, { useState, useEffect } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { Sun, Moon, Menu, X, BookOpen, Music, Home, Compass } from 'lucide-react';

export default function PublicLayout({ children }) {
    const { auth } = usePage().props;
    const [darkMode, setDarkMode] = useState(true); // Default to dark mode as per prd.md dark mode guidelines
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    useEffect(() => {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'light') {
            setDarkMode(false);
            document.documentElement.classList.remove('dark');
        } else {
            setDarkMode(true);
            document.documentElement.classList.add('dark');
        }
    }, []);

    const toggleTheme = () => {
        if (darkMode) {
            setDarkMode(false);
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        } else {
            setDarkMode(true);
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 text-slate-800 dark:text-zinc-100 transition-colors duration-300 font-sans relative overflow-hidden">
            {/* Background Watermark */}
            <div className="fixed inset-0 pointer-events-none z-0 flex items-center justify-center">
                <img src="/Logo-BOLU_RBG.png" className="w-[550px] h-[550px] object-contain opacity-[0.10] dark:opacity-[0.07] select-none" draggable="false" alt="" />
            </div>
            {/* Floating Glassmorphic Navbar */}
            <header className="sticky top-4 z-50 mx-auto max-w-7xl px-4">
                <nav className="flex items-center justify-between rounded-full border border-slate-200/50 bg-white/75 px-6 py-3 shadow-lg backdrop-blur-md dark:border-zinc-800/50 dark:bg-zinc-900/75 transition-all">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-full overflow-hidden shrink-0 ring-2 ring-indigo-500/20">
                            <img src="/Logo-BOLU.png" className="h-full w-full object-cover" alt="Logo BOLU" />
                        </div>
                        <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent dark:from-indigo-400 dark:to-violet-400">
                            BOLU
                        </span>
                    </Link>

                    {/* Desktop Menu */}
                    <div className="hidden md:flex items-center gap-8 font-medium">
                        <Link href="/" className="flex items-center gap-1 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                            <Home className="h-4 w-4" /> Home
                        </Link>
                        <Link href="/blog" className="flex items-center gap-1 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                            <BookOpen className="h-4 w-4" /> Blog
                        </Link>
                        <Link href="/song" className="flex items-center gap-1 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                            <Music className="h-4 w-4" /> Lagu Pujian
                        </Link>
                    </div>

                    {/* Actions */}
                    <div className="hidden md:flex items-center gap-4">
                        <button 
                            onClick={toggleTheme} 
                            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-500 dark:text-zinc-400 transition-colors"
                            aria-label="Toggle theme"
                        >
                            {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                        </button>

                        {auth?.user ? (
                            <Link 
                                href="/admin" 
                                className="rounded-full bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-md hover:bg-indigo-500 hover:scale-105 transition-all"
                            >
                                Dashboard
                            </Link>
                        ) : (
                            <Link 
                                href="/login" 
                                className="rounded-full border border-slate-200 dark:border-zinc-800 px-5 py-2 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-zinc-800 hover:scale-105 transition-all"
                            >
                                Login
                            </Link>
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <div className="flex items-center gap-2 md:hidden">
                        <button 
                            onClick={toggleTheme} 
                            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-500 dark:text-zinc-400 transition-colors"
                        >
                            {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                        </button>
                        <button 
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-500 dark:text-zinc-400 transition-colors"
                        >
                            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                        </button>
                    </div>
                </nav>

                {/* Mobile Menu Panel */}
                {mobileMenuOpen && (
                    <div className="absolute top-20 left-4 right-4 rounded-3xl border border-slate-200/50 bg-white/95 p-6 shadow-xl backdrop-blur-md dark:border-zinc-800/50 dark:bg-zinc-900/95 md:hidden animate-in fade-in slide-in-from-top-5 duration-200">
                        <div className="flex flex-col gap-4 font-semibold text-lg">
                            <Link 
                                href="/" 
                                onClick={() => setMobileMenuOpen(false)}
                                className="flex items-center gap-2 py-2 border-b border-slate-100 dark:border-zinc-800"
                            >
                                <Home className="h-5 w-5 text-indigo-500" /> Home
                            </Link>
                            <Link 
                                href="/blog" 
                                onClick={() => setMobileMenuOpen(false)}
                                className="flex items-center gap-2 py-2 border-b border-slate-100 dark:border-zinc-800"
                            >
                                <BookOpen className="h-5 w-5 text-indigo-500" /> Blog
                            </Link>
                            <Link 
                                href="/song" 
                                onClick={() => setMobileMenuOpen(false)}
                                className="flex items-center gap-2 py-2 border-b border-slate-100 dark:border-zinc-800"
                            >
                                <Music className="h-5 w-5 text-indigo-500" /> Lagu Pujian
                            </Link>
                            {auth?.user ? (
                                <Link 
                                    href="/admin" 
                                    className="mt-2 w-full text-center rounded-full bg-indigo-600 py-3 text-white shadow-md hover:bg-indigo-500"
                                >
                                    Dashboard
                                </Link>
                            ) : (
                                <Link 
                                    href="/login" 
                                    className="mt-2 w-full text-center rounded-full border border-slate-200 dark:border-zinc-800 py-3 hover:bg-slate-100 dark:hover:bg-zinc-800"
                                >
                                    Login
                                </Link>
                            )}
                        </div>
                    </div>
                )}
            </header>

            {/* Main Content */}
            <main className="mx-auto max-w-7xl px-4 py-8">
                {children}
            </main>

            {/* Premium Footer
            <footer className="mt-20 border-t border-slate-200 dark:border-zinc-900 bg-white/50 dark:bg-zinc-950/50 backdrop-blur-sm py-12 text-center text-sm text-slate-500 dark:text-zinc-400">
                <div className="mx-auto max-w-7xl px-4 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-2">
                        <span className="font-bold text-lg text-slate-800 dark:text-zinc-200">BOLU Organisation</span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 font-medium">.</span>
                    </div>
                    <div>
                        &copy; {new Date().getFullYear()} BOLU Gumulan. All rights reserved.
                    </div>
                </div>
            </footer> */}

            {/* Footer */}
                        <footer className="border-t border-white/5 mt-20">
                            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                                    {/* Brand */}
                                    <div className="md:col-span-2">
                                        <Link href="/" className="flex items-center gap-2 mb-4">
                                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-sky-400 flex items-center justify-center font-bold text-sm text-white">
                                                B
                                            </div>
                                            <span className="text-lg font-bold font-['Outfit'] gradient-text-blue">Bolu</span>
                                        </Link>
                                        <p className="text-slate-500 text-sm max-w-xs leading-relaxed">
                                            Bolu Organisation — Platform digital untuk persekutuan gereja. Kelola jadwal, lagu pujian, dan komunitas dengan mudah.
                                        </p>
                                    </div>

                                    {/* Navigasi */}
                                    <div>
                                        <h4 className="font-['Outfit'] font-semibold text-sm text-slate-800 dark:text-white mb-4">Navigasi</h4>
                                        <ul className="space-y-2">
                                            <li>
                                                <Link href="/" className="text-sm text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                                                    Home
                                                </Link>
                                            </li>
                                            <li>
                                                <Link href="/blog" className="text-sm text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                                                    Blog
                                                </Link>
                                            </li>
                                            <li>
                                                <Link href="/song" className="text-sm text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                                                    Lagu Pujian
                                                </Link>
                                            </li>
                                        </ul>
                                    </div>

                                    {/* Kontak */}
                                    <div>
                                        <h4 className="font-['Outfit'] font-semibold text-sm text-slate-800 dark:text-white mb-4">Kontak</h4>
                                        <ul className="space-y-2 text-sm text-slate-500">
                                            <li>developer@bolu.org</li>
                                            <li>Bolu Fellowship</li>
                                        </ul>
                                    </div>
                                </div>
            
                                <div className="divider-glow mt-8 mb-6" />
            
                                <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                                    <p className="text-xs text-slate-600">
                                        &copy; {new Date().getFullYear()} Bolu Organisation. All rights reserved.
                                    </p>
                                    <p className="text-xs text-slate-600">
                                        Built with ❤️ for the community
                                    </p>
                                </div>
                            </div>
                        </footer>
        </div>
    );
}
