
"use client";

import { GlassCard } from "@/components/ui/glass-card";
import { GlassButton } from "@/components/ui/glass-button";
import { AlertTriangle, Loader2 } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

interface ConfirmationModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    description: string;
    confirmText?: string;
    cancelText?: string;
    isLoading?: boolean;
    variant?: 'danger' | 'warning' | 'neutral';
}

export function ConfirmationModal({
    isOpen,
    onClose,
    onConfirm,
    title,
    description,
    confirmText = "Confirm",
    cancelText = "Cancel",
    isLoading = false,
    variant = 'neutral'
}: ConfirmationModalProps) {
    if (!isOpen) return null;

    const variantStyles = {
        danger: {
            icon: <AlertTriangle size={24} className="text-rose-600" />,
            iconBg: "bg-rose-100 dark:bg-rose-900/20",
            button: "bg-rose-600 hover:bg-rose-700 text-white"
        },
        warning: {
            icon: <AlertTriangle size={24} className="text-amber-600" />,
            iconBg: "bg-amber-100 dark:bg-amber-900/20",
            button: "bg-amber-600 hover:bg-amber-700 text-white"
        },
        neutral: {
            icon: <AlertTriangle size={24} className="text-zinc-600" />,
            iconBg: "bg-zinc-100 dark:bg-zinc-800",
            button: "bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-50 dark:text-zinc-900"
        }
    };

    const style = variantStyles[variant];

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="w-full max-w-sm"
                >
                    <GlassCard className="p-6 shadow-xl border-zinc-200 dark:border-zinc-800">
                        <div className="flex flex-col items-center text-center gap-4">
                            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${style.iconBg} mb-2`}>
                                {style.icon}
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 mb-2">{title}</h3>
                                <p className="text-sm text-muted-foreground leading-relaxed">
                                    {description}
                                </p>
                            </div>
                            <div className="flex gap-3 w-full mt-2">
                                <button
                                    onClick={onClose}
                                    disabled={isLoading}
                                    className="flex-1 px-4 py-2 text-sm font-medium text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-lg transition-colors disabled:opacity-50"
                                >
                                    {cancelText}
                                </button>
                                <button
                                    onClick={onConfirm}
                                    disabled={isLoading}
                                    className={`flex-1 px-4 py-2 text-sm font-medium rounded-lg transition-colors shadow-sm flex items-center justify-center gap-2 disabled:opacity-50 ${style.button}`}
                                >
                                    {isLoading && <Loader2 size={14} className="animate-spin" />}
                                    {confirmText}
                                </button>
                            </div>
                        </div>
                    </GlassCard>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
