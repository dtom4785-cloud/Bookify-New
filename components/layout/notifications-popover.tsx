"use client";

import { useState } from "react";
import { Bell, X, Check, Trash2, MessageSquare } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import Link from "next/link";

interface Notification {
    id: string;
    title: string;
    message: string;
    time: string;
    isRead: boolean;
    type: 'alert' | 'info' | 'success';
}

const mockNotifications: Notification[] = [];

export function NotificationsPopover() {
    const [isOpen, setIsOpen] = useState(false);
    const [notifications, setNotifications] = useState<Notification[]>(mockNotifications);

    const unreadCount = notifications.filter(n => !n.isRead).length;

    const markAsRead = (id: string) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    };

    const deleteNotification = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        setNotifications(prev => prev.filter(n => n.id !== id));
    };

    const markAllRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    };

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="text-muted-foreground hover:text-foreground transition-colors relative p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10"
            >
                <Bell size={18} />
                {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white dark:border-black transform translate-x-0 -translate-y-0" />
                )}
            </button>

            <AnimatePresence>
                {isOpen && (
                    <>
                        <div
                            className="fixed inset-0 z-40"
                            onClick={() => setIsOpen(false)}
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 10 }}
                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                            className="absolute right-0 top-12 w-80 sm:w-96 rounded-2xl bg-white dark:bg-zinc-900 border border-black/10 dark:border-white/10 shadow-xl z-50 flex flex-col overflow-hidden"
                            style={{ maxHeight: 'calc(100vh - 100px)' }}
                        >
                            {/* Header */}
                            <div className="flex justify-between items-center p-4 border-b border-black/5 dark:border-white/5 bg-white/50 dark:bg-black/50 backdrop-blur-sm sticky top-0 z-10">
                                <div>
                                    <h3 className="font-semibold text-sm">Notifications</h3>
                                    <p className="text-xs text-muted-foreground">You have {unreadCount} unread messages</p>
                                </div>
                                {unreadCount > 0 && (
                                    <button
                                        onClick={markAllRead}
                                        className="text-[10px] font-medium text-blue-500 hover:text-blue-600 px-2 py-1 rounded-full bg-blue-50 dark:bg-blue-900/20"
                                    >
                                        Mark all read
                                    </button>
                                )}
                            </div>

                            {/* List */}
                            <div className="overflow-y-auto max-h-[400px]">
                                {notifications.length === 0 ? (
                                    <div className="p-8 text-center text-muted-foreground">
                                        <Bell className="w-8 h-8 mx-auto mb-2 opacity-20" />
                                        <p className="text-sm">No notifications</p>
                                    </div>
                                ) : (
                                    <div className="divide-y divide-black/5 dark:divide-white/5">
                                        {notifications.map((notification) => (
                                            <div
                                                key={notification.id}
                                                className={cn(
                                                    "p-4 hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors relative group cursor-pointer",
                                                    !notification.isRead && "bg-blue-50/50 dark:bg-blue-900/10"
                                                )}
                                                onClick={() => markAsRead(notification.id)}
                                            >
                                                <div className="flex gap-3">
                                                    <div className={cn(
                                                        "w-2 h-2 mt-1.5 rounded-full shrink-0",
                                                        !notification.isRead ? "bg-blue-500" : "bg-transparent"
                                                    )} />
                                                    <div className="flex-1 space-y-1">
                                                        <div className="flex justify-between items-start">
                                                            <p className={cn("text-sm font-medium leading-none", !notification.isRead ? "text-foreground" : "text-muted-foreground")}>
                                                                {notification.title}
                                                            </p>
                                                            <span className="text-[10px] text-muted-foreground whitespace-nowrap ml-2">
                                                                {notification.time}
                                                            </span>
                                                        </div>
                                                        <p className="text-xs text-muted-foreground line-clamp-2">
                                                            {notification.message}
                                                        </p>
                                                    </div>
                                                </div>

                                                {/* Delete Action (visible on hover) */}
                                                <button
                                                    onClick={(e) => deleteNotification(notification.id, e)}
                                                    className="absolute top-2 right-2 p-1.5 text-muted-foreground hover:text-red-500 rounded-md hover:bg-red-50 dark:hover:bg-red-900/20 opacity-0 group-hover:opacity-100 transition-opacity"
                                                    title="Delete"
                                                >
                                                    <X size={12} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Footer */}
                            <div className="p-2 border-t border-black/5 dark:border-white/5 bg-gray-50 dark:bg-black/20 text-center">
                                <Link href="/notifications" onClick={() => setIsOpen(false)}>
                                    <button className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors w-full py-1">
                                        View all notifications
                                    </button>
                                </Link>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
}
