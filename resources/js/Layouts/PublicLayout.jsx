import React, { useState, useEffect } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { Sun, Moon, Menu, X, BookOpen, Music, Home, Compass, Users } from 'lucide-react';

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
        <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 text-slate-800 dark:text-zinc-100 transition-colors duration-300 font-sans relative overflow-x-hidden">
            {/* Background Watermark */}
            <div className="fixed inset-0 pointer-events-none z-0 flex items-center justify-center">
                <img src="/Logo-BOLU_RBG.png" className="w-[550px] h-[550px] object-contain opacity-[0.10] dark:opacity-[0.07] select-none" draggable="false" alt="" />
            </div>
            {/* Floating Glassmorphic Navbar */}
            <header className="sticky top-4 z-50 mx-auto max-w-7xl px-4">
                <nav className="flex items-center justify-between rounded-full border border-slate-200/50 bg-white/75 px-6 py-3 shadow-lg backdrop-blur-md dark:border-zinc-800/50 dark:bg-zinc-900/75 transition-all">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-full overflow-hidden shrink-0 ring-2 ring-blue-900/20 dark:ring-blue-400/20">
                            <img src="/Logo-BOLU.png" className="h-full w-full object-cover" alt="Logo BOLU" />
                        </div>
                        <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-blue-800 to-slate-900 bg-clip-text text-transparent dark:from-blue-400 dark:to-slate-300">
                            BOLU
                        </span>
                    </Link>

                    {/* Desktop Menu */}
                    <div className="hidden md:flex items-center gap-8 font-medium">
                        <Link href="/" className="flex items-center gap-1 hover:text-blue-800 dark:hover:text-blue-400 transition-colors">
                            <Home className="h-4 w-4" /> Home
                        </Link>
                        <Link href="/blog" className="flex items-center gap-1 hover:text-blue-800 dark:hover:text-blue-400 transition-colors">
                            <BookOpen className="h-4 w-4" /> Blog
                        </Link>
                        <Link href="/song" className="flex items-center gap-1 hover:text-blue-800 dark:hover:text-blue-400 transition-colors">
                            <Music className="h-4 w-4" /> Songs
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
                                className="rounded-full bg-blue-900 px-5 py-2 text-sm font-semibold text-white shadow-md hover:bg-blue-800 hover:scale-105 transition-all"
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
                                <Home className="h-5 w-5 text-blue-800 dark:text-blue-400" /> Home
                            </Link>
                            <Link 
                                href="/blog" 
                                onClick={() => setMobileMenuOpen(false)}
                                className="flex items-center gap-2 py-2 border-b border-slate-100 dark:border-zinc-800"
                            >
                                <BookOpen className="h-5 w-5 text-blue-800 dark:text-blue-400" /> Blog
                            </Link>
                            <Link 
                                href="/song" 
                                onClick={() => setMobileMenuOpen(false)}
                                className="flex items-center gap-2 py-2 border-b border-slate-100 dark:border-zinc-800"
                            >
                                <Music className="h-5 w-5 text-blue-800 dark:text-blue-400" /> Songs
                            </Link>
                            {auth?.user ? (
                                <Link 
                                    href="/admin" 
                                    className="mt-2 w-full text-center rounded-full bg-blue-900 py-3 text-white shadow-md hover:bg-blue-800"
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

            {/* Footer */}
            <footer className="border-t border-slate-200 dark:border-zinc-800 mt-20 bg-white/50 dark:bg-zinc-950/50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
                        {/* Brand */}
                        <div className="md:col-span-2">
                            <Link href="/" className="flex items-center gap-2.5">
                                <div className="h-8 w-8 rounded-full overflow-hidden shrink-0 ring-2 ring-blue-900/20 dark:ring-blue-400/20">
                                    <img src="/Logo-BOLU.png" className="h-full w-full object-cover" alt="Logo BOLU" />
                                </div>
                                <span className="text-lg font-bold bg-gradient-to-r from-blue-800 to-slate-900 bg-clip-text text-transparent dark:from-blue-400 dark:to-slate-300">Bolu</span>
                            </Link>
                            <p className="text-slate-500 dark:text-zinc-400 text-sm max-w-xs leading-relaxed mt-3">
                                Bolu Organisation — Platform digital untuk persekutuan gereja. Kelola jadwal, lagu pujian, dan komunitas dengan mudah.
                            </p>
                        </div>

                        {/* Navigasi */}
                        <div>
                            <h4 className="font-semibold text-sm text-slate-800 dark:text-white mb-4">Navigasi</h4>
                            <ul className="space-y-2">
                                <li><Link href="/" className="text-sm text-slate-500 dark:text-zinc-400 hover:text-blue-800 dark:hover:text-blue-400 transition-colors">Home</Link></li>
                                <li><Link href="/blog" className="text-sm text-slate-500 dark:text-zinc-400 hover:text-blue-800 dark:hover:text-blue-400 transition-colors">Blog</Link></li>
                                <li><Link href="/song" className="text-sm text-slate-500 dark:text-zinc-400 hover:text-blue-800 dark:hover:text-blue-400 transition-colors">Songs</Link></li>
                            </ul>
                        </div>

                        {/* Social */}
                        <div>
                            <h4 className="font-semibold text-sm text-slate-800 dark:text-white mb-4">Social</h4>
                            <ul className="space-y-3">
                                <li>
                                    <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 text-sm text-slate-500 dark:text-zinc-400 hover:text-blue-800 dark:hover:text-blue-400 transition-colors group">
                                        <svg className="h-4 w-4 text-slate-400 dark:text-zinc-500 group-hover:text-blue-800 dark:group-hover:text-blue-400 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                                            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                                            <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                                        </svg>
                                        <span>Instagram</span>
                                    </a>
                                </li>
                                <li>
                                    <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 text-sm text-slate-500 dark:text-zinc-400 hover:text-blue-800 dark:hover:text-blue-400 transition-colors group">
                                        <svg className="h-4 w-4 text-slate-400 dark:text-zinc-500 group-hover:text-blue-800 dark:group-hover:text-blue-400 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                                            <path d="M9 18c-4.51 2-5-2-7-2" />
                                        </svg>
                                        <span>Github</span>
                                    </a>
                                </li>
                                <li>
                                    <a href="#" className="flex items-center gap-2.5 text-sm text-slate-500 dark:text-zinc-400 hover:text-blue-800 dark:hover:text-blue-400 transition-colors group">
                                        <Users className="h-4 w-4 text-slate-400 dark:text-zinc-500 group-hover:text-blue-800 dark:group-hover:text-blue-400 transition-colors" />
                                        <span>Community</span>
                                    </a>
                                </li>
                            </ul>
                        </div>

                        {/* Kontak */}
                        <div>
                            <h4 className="font-semibold text-sm text-slate-800 dark:text-white mb-4">Kontak</h4>
                            <ul className="space-y-2 text-sm text-slate-500 dark:text-zinc-400">
                                <li><a href="mailto:apriano147@gmail.com" className="hover:text-blue-800 dark:hover:text-blue-400 transition-colors">apriano147@gmail.com</a></li>
                                <li>Developer by Apriano Adi Putra</li>
                            </ul>
                        </div>
                    </div>

                    <div className="h-px bg-slate-200 dark:bg-zinc-800 mt-8 mb-6" />

                    <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                        <p className="text-xs text-slate-500 dark:text-zinc-500">&copy; {new Date().getFullYear()} Bolu Organisation.</p>
                        <p className="text-xs text-slate-500 dark:text-zinc-500">Thank You For Coming</p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
