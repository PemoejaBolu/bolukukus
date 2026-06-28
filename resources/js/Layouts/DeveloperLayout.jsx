import { Link, usePage, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import {
    LayoutDashboard, Users, BookOpen, Music, Calendar,
    Settings, Sliders, LogOut, Menu, X, ChevronDown,
    Sun, Moon, Monitor
} from 'lucide-react';

export default function DeveloperLayout({ header, children }) {
    const { auth } = usePage().props;
    const user = auth?.user;
    const isDeveloper = user?.roles?.includes('developer');

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [theme, setTheme] = useState(() => {
        return localStorage.getItem('admin_theme') || 'system';
    });
    const [showThemeMenu, setShowThemeMenu] = useState(false);

    useEffect(() => {
        const applyTheme = (t) => {
            if (t === 'dark') {
                document.documentElement.classList.add('dark');
            } else if (t === 'light') {
                document.documentElement.classList.remove('dark');
            } else {
                // system
                const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                if (systemPrefersDark) {
                    document.documentElement.classList.add('dark');
                } else {
                    document.documentElement.classList.remove('dark');
                }
            }
        };

        applyTheme(theme);
        localStorage.setItem('admin_theme', theme);

        if (theme === 'system') {
            const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
            const handleChange = (e) => {
                if (e.matches) {
                    document.documentElement.classList.add('dark');
                } else {
                    document.documentElement.classList.remove('dark');
                }
            };
            mediaQuery.addEventListener('change', handleChange);
            return () => mediaQuery.removeEventListener('change', handleChange);
        }
    }, [theme]);

    const isCrudActive = (model) => {
        if (!route().current('crud.*')) return false;
        try { return route().params.model === model; } catch { return false; }
    };

    const navItems = [
        { label: 'Dashboard', icon: LayoutDashboard, href: '/admin', active: route().current('admin.dashboard') },
        { label: 'Members', icon: Users, href: '/admin/crud/member', active: isCrudActive('member') },
        { label: 'Blogs', icon: BookOpen, href: '/admin/crud/blog', active: isCrudActive('blog') },
        { label: 'Songs', icon: Music, href: '/admin/crud/song', active: isCrudActive('song') },
        { label: 'Jadwals', icon: Calendar, href: '/admin/crud/jadwal', active: isCrudActive('jadwal') },
        ...(isDeveloper ? [
            { label: 'Options', icon: Sliders, href: '/admin/options', active: route().current('options.*') },
        ] : []),
        { label: 'Settings', icon: Settings, href: '/admin/settings', active: route().current('settings.*') },
    ];

    const handleLogout = () => {
        router.post(route('logout'));
    };

    return (
        <div className="flex h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-white overflow-hidden transition-colors duration-200 relative">
            {/* Background Watermark */}
            <div className="fixed inset-0 pointer-events-none z-0 flex items-center justify-center">
                <img src="/Logo-BOLU_RBG.png" className="w-[500px] h-[500px] object-contain opacity-[0.04] dark:opacity-[0.08] select-none" draggable="false" alt="" />
            </div>
            {/* Mobile overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`fixed inset-y-0 left-0 z-50 w-64 transform border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/95 backdrop-blur-xl transition-all duration-350 lg:relative lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="flex h-full flex-col">
                    {/* Brand */}
                    <div className="flex h-16 items-center justify-between border-b border-slate-200 dark:border-slate-800 px-6">
                        <Link href="/admin" className="flex items-center gap-2.5">
                            <div className="h-8 w-8 rounded-full overflow-hidden shrink-0 ring-2 ring-blue-500/20">
                                <img src="/Logo-BOLU.png" className="h-full w-full object-cover" alt="Logo BOLU" />
                            </div>
                            <span className="text-lg font-bold font-['Outfit'] tracking-tight text-slate-950 dark:text-white">BOLU Admin</span>
                        </Link>
                        <button onClick={() => setSidebarOpen(false)} className="text-slate-500 hover:text-slate-950 dark:hover:text-white lg:hidden">
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
                        {navItems.map((item) => {
                            const isActive = item.active;
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setSidebarOpen(false)}
                                    className={`sidebar-link group ${isActive ? 'sidebar-link-active' : ''}`}
                                >
                                    <item.icon className={`h-5 w-5 ${isActive ? 'text-blue-400' : 'text-slate-500 group-hover:text-white'}`} />
                                    <span>{item.label}</span>
                                    {item.label === 'Members' && (
                                        <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-md bg-blue-500/10 text-[10px] font-bold text-blue-400">M</span>
                                    )}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Bottom: Theme toggle + Logout */}
                    <div className="border-t border-slate-200 dark:border-slate-800 p-4 space-y-2">
                        <div className="flex items-center justify-between px-3 py-2">
                            <div className="flex items-center gap-2">
                                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white">
                                    {user?.name?.charAt(0) || 'U'}
                                </div>
                                <div className="text-xs">
                                    <div className="font-semibold text-slate-950 dark:text-white truncate max-w-[120px]">{user?.name}</div>
                                    <div className="text-slate-500">{isDeveloper ? 'Developer' : 'Admin'}</div>
                                </div>
                            </div>
                            <div className="relative">
                                <button onClick={() => setShowThemeMenu(!showThemeMenu)} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-950 dark:hover:text-white transition-colors flex items-center justify-center">
                                    {theme === 'light' && <Sun className="h-4 w-4" />}
                                    {theme === 'dark' && <Moon className="h-4 w-4" />}
                                    {theme === 'system' && <Monitor className="h-4 w-4" />}
                                </button>
                                {showThemeMenu && (
                                    <div className="absolute right-0 bottom-full mb-2 z-50 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1.5 shadow-xl min-w-[120px] text-xs">
                                        <button onClick={() => { setTheme('light'); setShowThemeMenu(false); }} className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left transition-colors ${theme === 'light' ? 'bg-blue-600/10 text-blue-600 dark:text-blue-400' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}>
                                            <Sun className="h-3.5 w-3.5" /> Terang
                                        </button>
                                        <button onClick={() => { setTheme('dark'); setShowThemeMenu(false); }} className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left transition-colors ${theme === 'dark' ? 'bg-blue-600/10 text-blue-600 dark:text-blue-400' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}>
                                            <Moon className="h-3.5 w-3.5" /> Gelap
                                        </button>
                                        <button onClick={() => { setTheme('system'); setShowThemeMenu(false); }} className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left transition-colors ${theme === 'system' ? 'bg-blue-600/10 text-blue-600 dark:text-blue-400' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}>
                                            <Monitor className="h-3.5 w-3.5" /> Sistem
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="sidebar-link w-full text-slate-500 hover:text-red-400 group"
                        >
                            <LogOut className="h-5 w-5 group-hover:text-red-400" />
                            <span>Logout</span>
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex flex-1 flex-col overflow-hidden bg-slate-50 dark:bg-slate-950">
                {/* Top bar */}
                <header className="flex h-16 items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/50 px-4 lg:px-6 backdrop-blur-xl transition-all duration-200">
                    <div className="flex items-center gap-4">
                        <button onClick={() => setSidebarOpen(true)} className="text-slate-500 hover:text-slate-950 dark:hover:text-white lg:hidden">
                            <Menu className="h-6 w-6" />
                        </button>
                        {header && (
                            <h1 className="text-lg font-bold font-['Outfit'] text-slate-800 dark:text-white truncate">{header}</h1>
                        )}
                    </div>
                    <div className="flex items-center gap-3">
                        <Link href="/" className="text-xs text-slate-500 hover:text-blue-500 transition-colors">
                            Lihat Website
                        </Link>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 overflow-y-auto p-4 lg:p-6">
                    <div className="mx-auto max-w-7xl">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
