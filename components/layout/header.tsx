"use client";

import { useState, useEffect } from "react";
import { Search, Bell, User, LogOut, Settings, CreditCard, Moon, Sun, Plus } from "lucide-react";
import { GlassButton } from "@/components/ui/glass-button";
import { NotificationsPopover } from "@/components/layout/notifications-popover";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useTheme } from "next-themes";

import { ImportModal } from "@/components/layout/import-modal";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export function Header() {
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isImportOpen, setIsImportOpen] = useState(false);
    const { theme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);
    const [user, setUser] = useState<any>(null);
    const router = useRouter();

    useEffect(() => {
        setMounted(true);
        const checkUser = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            setUser(session?.user || null);
        };
        checkUser();

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user || null);
        });

        return () => subscription.unsubscribe();
    }, []);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        setIsProfileOpen(false);
        setUser(null);
        window.location.href = '/login';
    };

    return (
        <>
            <ImportModal isOpen={isImportOpen} onClose={() => setIsImportOpen(false)} />
            <header className="flex h-16 items-center justify-between px-6 border-b border-black/[0.04] dark:border-white/[0.1] backdrop-blur-sm bg-white/50 dark:bg-black/50 sticky top-0 z-[60]">
                <div className="flex items-center gap-4 w-1/3">
                    {/* Search Removed */}
                </div>

                <div className="flex items-center gap-3">
                    {user ? (
                        <>
                            <div className="relative group">
                                <button className="flex items-center justify-center w-8 h-8 rounded-full bg-black text-white dark:bg-white dark:text-black hover:scale-105 transition-transform shadow-sm">
                                    <Plus size={18} />
                                </button>
                                <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-zinc-900 border border-black/10 dark:border-white/10 rounded-xl shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 overflow-hidden">
                                    <div className="px-3 py-2 text-xs font-semibold text-muted-foreground bg-black/5 dark:bg-white/5 uppercase tracking-wider">
                                        Create New
                                    </div>
                                    <div className="p-1">
                                        {[
                                            { label: 'Invoice', action: () => router.push('/sales/new') },
                                            { label: 'Expense', action: () => router.push('/purchases') },
                                            { label: 'Subscription', action: () => router.push('/subscriptions/add') },
                                            { label: 'Import Data', action: () => setIsImportOpen(true) }
                                        ].map((item) => (
                                            <button
                                                key={item.label}
                                                onClick={item.action}
                                                className="w-full text-left px-3 py-2 text-sm text-foreground hover:bg-black/5 dark:hover:bg-white/5 rounded-lg transition-colors"
                                            >
                                                {item.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </>
                    ) : null}

                    <NotificationsPopover />

                    {user ? (
                        <div className="relative">
                            <button
                                onClick={() => setIsProfileOpen(!isProfileOpen)}
                                className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden border border-black/10 transition-transform active:scale-95"
                            >
                                <div className="w-full h-full flex items-center justify-center bg-gradient-to-tr from-blue-100 to-indigo-100 text-indigo-600 text-xs font-bold uppercase">
                                    {(user.user_metadata?.full_name || user.email || 'U')[0]}
                                </div>
                            </button>

                            <AnimatePresence>
                                {isProfileOpen && (
                                    <>
                                        <div
                                            className="fixed inset-0 z-40"
                                            onClick={() => setIsProfileOpen(false)}
                                        />
                                        <motion.div
                                            initial={{ opacity: 0, scale: 0.95, y: 10 }}
                                            animate={{ opacity: 1, scale: 1, y: 0 }}
                                            exit={{ opacity: 0, scale: 0.95, y: 10 }}
                                            className="absolute right-0 top-12 w-56 p-2 rounded-xl bg-white dark:bg-zinc-900 border border-black/10 dark:border-white/10 shadow-lg z-50 flex flex-col gap-1"
                                        >
                                            <div className="px-3 py-2 border-b border-black/5 dark:border-white/5 mb-1">
                                                <p className="text-sm font-medium truncate">{user.user_metadata?.full_name || 'Bookify User'}</p>
                                                <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                                            </div>
                                            <Link href="/settings" onClick={() => setIsProfileOpen(false)}>
                                                <button className="w-full text-left flex items-center gap-2 px-3 py-2 text-sm text-foreground hover:bg-black/5 dark:hover:bg-white/5 rounded-lg transition-colors">
                                                    <Settings size={14} /> Settings
                                                </button>
                                            </Link>
                                            <button className="w-full text-left flex items-center gap-2 px-3 py-2 text-sm text-foreground hover:bg-black/5 dark:hover:bg-white/5 rounded-lg transition-colors">
                                                <CreditCard size={14} /> Billing
                                            </button>
                                            <div className="h-px bg-black/5 dark:bg-white/5 my-1" />
                                            <button
                                                onClick={handleLogout}
                                                className="w-full text-left flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-lg transition-colors"
                                            >
                                                <LogOut size={14} /> Log out
                                            </button>
                                        </motion.div>
                                    </>
                                )}
                            </AnimatePresence>
                        </div>
                    ) : (
                        <Link href="/login">
                            <GlassButton className="bg-blue-600 text-white hover:bg-blue-700 border-none">
                                Sign Up Here
                            </GlassButton>
                        </Link>
                    )}
                </div>
            </header>
        </>
    );
}
