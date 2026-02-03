"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    LayoutDashboard,
    TrendingUp,
    ShoppingBag,
    FileText,
    Users,
    Calculator,
    Landmark,
    Contact,
    FolderKanban,
    BookOpenCheck,
    ChevronRight,
    ChevronLeft,
    Settings,
    HelpCircle,
    Store
} from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/" },
    { icon: TrendingUp, label: "Sales", href: "/sales" },
    { icon: ShoppingBag, label: "Expenses", href: "/purchases" },
    { icon: FileText, label: "Reporting", href: "/reporting" },
    { icon: Users, label: "Payroll", href: "/payroll" },
    { icon: Calculator, label: "Accounting", href: "/accounting" },
    { icon: Landmark, label: "Tax & VAT", href: "/tax" },
    { icon: TrendingUp, label: "Profit Autopsy", href: "/shopify-insights" },
    { icon: FolderKanban, label: "Projects", href: "/projects" },
];

const bottomItems = [
    { icon: Store, label: "Shopify Store", href: "/settings/shopify" },
    { icon: Settings, label: "Settings", href: "/settings" },
    { icon: HelpCircle, label: "Help & Support", href: "/help" },
];

export function Sidebar() {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const pathname = usePathname();

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
                e.preventDefault();
                setIsCollapsed(prev => !prev);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    return (
        <motion.div
            initial={false}
            animate={{ width: isCollapsed ? 80 : 250 }}
            transition={{ type: "spring", stiffness: 400, damping: 40 }}
            className="hidden lg:flex flex-col h-screen border-r border-black/[0.04] bg-white dark:bg-black dark:border-white/[0.1] z-50 relative shadow-[1px_0_20px_rgba(0,0,0,0.02)]"
        >
            {/* Brand */}
            <div className="h-24 flex items-center justify-center border-b border-black/[0.04] dark:border-white/[0.1] shrink-0">
                <AnimatePresence mode="wait">
                    {!isCollapsed ? (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="relative w-full h-full"
                        >
                            <img src="https://ik.imagekit.io/o4knhlrim/Untitled_design__1_-removebg-preview.png?updatedAt=1769375711260" alt="Bookify" className="w-full h-full object-contain dark:invert" />
                        </motion.div>
                    ) : (
                        <div className="w-10 h-10 bg-black dark:bg-white text-white dark:text-black rounded-xl flex items-center justify-center shadow-lg shadow-black/20 shrink-0">
                            <BookOpenCheck size={20} />
                        </div>
                    )}
                </AnimatePresence>
            </div>

            {/* Nav */}
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto custom-scrollbar">
                {menuItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link key={item.href} href={item.href}>
                            <div
                                className={cn(
                                    "flex items-center p-3 rounded-xl transition-all cursor-pointer group relative overflow-hidden",
                                    isActive
                                        ? "bg-black/[0.04] dark:bg-white/[0.1] text-foreground font-medium"
                                        : "text-muted-foreground hover:bg-black/[0.02] dark:hover:bg-white/[0.05] hover:text-foreground",
                                    isCollapsed ? "justify-center" : "gap-3"
                                )}
                            >
                                <item.icon size={20} className={cn("shrink-0 transition-colors", isActive ? "text-black dark:text-white" : "group-hover:text-black dark:group-hover:text-white")} />
                                <AnimatePresence mode="wait">
                                    {!isCollapsed && (
                                        <motion.span
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: -10 }}
                                            transition={{ duration: 0.2 }}
                                            className="whitespace-nowrap overflow-hidden text-sm"
                                        >
                                            {item.label}
                                        </motion.span>
                                    )}
                                </AnimatePresence>
                            </div>
                        </Link>
                    )
                })}
            </nav>

            {/* Bottom Actions */}
            <div className="p-3 border-t border-black/[0.04] dark:border-white/[0.1] space-y-1 shrink-0">
                {bottomItems.map((item) => (
                    <Link key={item.href} href={item.href}>
                        <div
                            className={cn(
                                "flex items-center p-3 rounded-xl transition-all cursor-pointer group relative overflow-hidden text-muted-foreground hover:bg-black/[0.02] dark:hover:bg-white/[0.05] hover:text-foreground",
                                isCollapsed ? "justify-center" : "gap-3"
                            )}
                        >
                            <item.icon size={20} className="shrink-0 transition-colors group-hover:text-black dark:group-hover:text-white" />
                            <AnimatePresence mode="wait">
                                {!isCollapsed && (
                                    <motion.span
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -10 }}
                                        transition={{ duration: 0.2 }}
                                        className="whitespace-nowrap overflow-hidden text-sm"
                                    >
                                        {item.label}
                                    </motion.span>
                                )}
                            </AnimatePresence>
                        </div>
                    </Link>
                ))}
            </div>

            {/* Toggle */}
            <button
                onClick={() => setIsCollapsed(!isCollapsed)}
                className="absolute -right-3 top-20 w-6 h-6 bg-white dark:bg-zinc-900 border border-black/10 dark:border-white/10 rounded-full flex items-center justify-center shadow-sm hover:scale-110 transition-transform text-muted-foreground hover:text-foreground outline-none focus:outline-none focus:ring-0 z-50"
                title="Toggle Sidebar (Ctrl + B)"
            >
                {isCollapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
            </button>
        </motion.div>
    );
}
