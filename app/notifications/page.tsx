"use client";

import { useState } from "react";
import { Search, Bell, Filter, Check, MoreHorizontal } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { motion } from "framer-motion";

const initialNotifications = [
    {
        id: '1',
        title: 'New Invoice Paid',
        message: 'Acme Corp paid invoice #INV-2024-001 ($1,200)',
        time: '2 mins ago',
        isRead: false,
        type: 'success'
    },
    {
        id: '2',
        title: 'Tax Deadline Approaching',
        message: 'Q1 VAT return is due in 5 days.',
        time: '1 hour ago',
        isRead: false,
        type: 'alert'
    },
    {
        id: '3',
        title: 'System Update',
        message: 'Bookify will undergo maintenance tonight at 2 AM.',
        time: '5 hours ago',
        isRead: true,
        type: 'info'
    },
    {
        id: '4',
        title: 'New Expense Detected',
        message: 'Amazon Web Services charged $24.00.',
        time: '1 day ago',
        isRead: true,
        type: 'info'
    },
    {
        id: '5',
        title: 'Welcome to Bookify',
        message: 'Get started by connecting your bank account.',
        time: '2 days ago',
        isRead: true,
        type: 'success'
    }
];

export default function NotificationsPage() {
    const [notifications, setNotifications] = useState(initialNotifications);
    const [filter, setFilter] = useState<'all' | 'unread'>('all');

    const filtered = filter === 'all' ? notifications : notifications.filter(n => !n.isRead);

    const markAsRead = (id: string) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    };

    const markAllRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto pb-20 space-y-6"
        >
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold">Notifications</h1>
                    <p className="text-muted-foreground">Stay updated with your account activity.</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={markAllRead}
                        className="text-sm font-medium px-4 py-2 rounded-xl bg-white dark:bg-white/5 border border-black/5 hover:bg-black/5 transition-colors"
                    >
                        Mark all read
                    </button>
                </div>
            </div>

            <GlassCard className="min-h-[500px] flex flex-col overflow-hidden">
                <div className="p-4 border-b border-black/5 dark:border-white/5 flex items-center gap-4 sticky top-0 bg-white/50 dark:bg-black/50 backdrop-blur-md z-10">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <input
                            placeholder="Search notifications..."
                            className="w-full bg-transparent pl-9 pr-4 py-2 text-sm focus:outline-none"
                        />
                    </div>
                    <div className="flex gap-1 bg-black/5 dark:bg-white/5 p-1 rounded-lg">
                        <button
                            onClick={() => setFilter('all')}
                            className={`text-xs font-medium px-3 py-1.5 rounded-md transition-all ${filter === 'all' ? 'bg-white dark:bg-zinc-800 shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                        >
                            All
                        </button>
                        <button
                            onClick={() => setFilter('unread')}
                            className={`text-xs font-medium px-3 py-1.5 rounded-md transition-all ${filter === 'unread' ? 'bg-white dark:bg-zinc-800 shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                        >
                            Unread
                        </button>
                    </div>
                </div>

                <div className="divide-y divide-black/5 dark:divide-white/5">
                    {filtered.length === 0 ? (
                        <div className="p-12 text-center text-muted-foreground">
                            <Bell className="w-12 h-12 mx-auto mb-3 opacity-20" />
                            <p>No notifications found</p>
                        </div>
                    ) : (
                        filtered.map((n) => (
                            <motion.div
                                key={n.id}
                                layout
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className={`p-4 flex gap-4 hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors cursor-pointer group ${!n.isRead ? 'bg-blue-50/30 dark:bg-blue-900/10' : ''}`}
                                onClick={() => markAsRead(n.id)}
                            >
                                <div className={`w-2 h-2 mt-2 rounded-full shrink-0 ${!n.isRead ? 'bg-blue-500' : 'bg-transparent'}`} />
                                <div className="flex-1">
                                    <div className="flex justify-between items-start mb-1">
                                        <h4 className={`text-sm font-medium ${!n.isRead ? 'text-foreground' : 'text-muted-foreground'}`}>{n.title}</h4>
                                        <span className="text-xs text-muted-foreground">{n.time}</span>
                                    </div>
                                    <p className="text-sm text-muted-foreground">{n.message}</p>
                                </div>
                                <button className="opacity-0 group-hover:opacity-100 p-2 hover:bg-black/5 rounded-full transition-all">
                                    <MoreHorizontal size={16} className="text-muted-foreground" />
                                </button>
                            </motion.div>
                        ))
                    )}
                </div>
            </GlassCard>
        </motion.div>
    );
}
