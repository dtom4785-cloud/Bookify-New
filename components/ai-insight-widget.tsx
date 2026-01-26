"use client";

import { useState, useEffect } from "react";
import { Sparkles, ArrowRight, ShieldCheck, Lock, X as XIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";

type WidgetState = 'IDLE' | 'ACTIVATING' | 'ACTIVE' | 'ERROR';

export function AiInsightWidget({ className }: { className?: string }) {
    const [state, setState] = useState<WidgetState>('IDLE');
    const [insights, setInsights] = useState<string[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);

    // Load state from local storage
    useEffect(() => {
        const isAIActive = localStorage.getItem('bookify_ai_active');
        if (isAIActive === 'true') {
            handleActivate(true); // fast activation without delay
        }
    }, []);

    // Carousel Timer
    useEffect(() => {
        if (state === 'ACTIVE' && insights.length > 1) {
            const timer = setInterval(() => {
                setCurrentIndex(prev => (prev + 1) % insights.length);
            }, 6000); // 6 seconds per insight
            return () => clearInterval(timer);
        }
    }, [state, insights]);

    const handleActivate = async (skipDelay = false) => {
        setState(prev => prev === 'ACTIVE' ? 'ACTIVE' : 'ACTIVATING');

        try {
            if (!skipDelay) {
                // Elegant delay for the activation animation
                await new Promise(r => setTimeout(r, 2000));
            }

            const res = await fetch('/api/ai/insight', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({})
            });

            const data = await res.json();

            if (data.error) {
                // Even if config error, we might just show a polished error state or revert
                setState('ERROR');
                setInsights(["Intelligence currently unavailable. Please check system status."]);
                console.error(data.error);
            } else {
                setState('ACTIVE');
                // Ensure array
                const newInsights = data.insights || [data.insight || "System active."];
                setInsights(newInsights);
                localStorage.setItem('bookify_ai_active', 'true');
            }
        } catch (e) {
            setState('ERROR');
            setInsights(["Unable to activate intelligence."]);
        }
    };

    const handleDeactivate = (e: React.MouseEvent) => {
        e.stopPropagation();
        setState('IDLE');
        setInsights([]);
        localStorage.removeItem('bookify_ai_active');
    };

    return (
        <section className={cn(
            "group relative overflow-hidden rounded-xl border bg-white p-6 shadow-sm transition-all dark:bg-zinc-900/50",
            state === 'ACTIVATING' ? "border-indigo-500/50 ring-1 ring-indigo-500/20" :
                state === 'ACTIVE' ? "border-indigo-200 dark:border-indigo-900/50" :
                    "border-zinc-200 dark:border-zinc-800 hover:shadow-md",
            className
        )}>
            {/* Animated Border Gradient for ACTIVATING state */}
            {state === 'ACTIVATING' && (
                <motion.div
                    layoutId="activation-glow"
                    className="absolute inset-0 pointer-events-none"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                >
                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/0 via-indigo-500/5 to-indigo-500/0 animate-shimmer" style={{ backgroundSize: '200% 100%' }} />
                    <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-50" />
                </motion.div>
            )}

            {/* Elegant Header */}
            <header className="flex items-center justify-between mb-4 relative z-10">
                <div className="flex items-center gap-2.5">
                    <div className={cn(
                        "flex h-8 w-8 items-center justify-center rounded-full border transition-colors duration-500",
                        state === 'ACTIVE' ? "border-indigo-100 bg-indigo-50 text-indigo-600 dark:border-indigo-900/50 dark:bg-indigo-900/20 dark:text-indigo-400" :
                            state === 'ACTIVATING' ? "border-indigo-200 bg-indigo-50 text-indigo-500 animate-pulse" :
                                "border-zinc-200 bg-transparent text-zinc-400 dark:border-zinc-800"
                    )}>
                        <Sparkles size={14} className={cn(state === 'ACTIVATING' && "animate-spin-slow")} />
                    </div>
                    <div>
                        <h3 className="font-semibold text-zinc-900 dark:text-zinc-50 text-sm tracking-tight">Financial Intelligence</h3>
                    </div>
                </div>

                {state === 'ACTIVE' && (
                    <div className="flex items-center gap-2">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="flex items-center gap-1.5 rounded-full bg-indigo-50/50 px-2 py-0.5 border border-indigo-100/50 dark:bg-indigo-900/10 dark:border-indigo-900/20"
                        >
                            <ShieldCheck size={10} className="text-indigo-600 dark:text-indigo-500" />
                            <span className="text-[10px] font-medium text-indigo-700 dark:text-indigo-400">Active</span>
                        </motion.div>
                        <button onClick={handleDeactivate} className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors" title="Turn Off Intelligence">
                            <span className="sr-only">Turn Off</span>
                            <XIcon className="w-3.5 h-3.5" />
                        </button>
                    </div>
                )}
            </header>

            {/* Content Body */}
            <div className="min-h-[48px] pl-[42px] relative z-10">
                <AnimatePresence mode="wait">
                    {/* IDLE STATE - The "Off" state */}
                    {state === 'IDLE' && (
                        <motion.div
                            key="idle"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="space-y-3"
                        >
                            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                                Activate financial intelligence to reveal hidden expense patterns and opportunities.
                            </p>
                            <div className="flex items-center gap-3 pt-1">
                                <button
                                    onClick={() => handleActivate(false)}
                                    className="inline-flex items-center justify-center rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200 transition-all hover:scale-105 active:scale-95"
                                >
                                    Activate Insight
                                </button>
                                <span className="flex items-center gap-1.5 text-[10px] text-zinc-400">
                                    <Lock size={10} />
                                    Secure Enclave
                                </span>
                            </div>
                        </motion.div>
                    )}

                    {/* ACTIVATING STATE */}
                    {state === 'ACTIVATING' && (
                        <motion.div
                            key="activating"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="space-y-2 py-1"
                        >
                            <div className="h-4 w-3/4 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800" />
                            <div className="h-4 w-1/2 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800" />
                            <p className="text-[10px] text-indigo-500 font-medium">Calibrating models...</p>
                        </motion.div>
                    )}

                    {/* ACTIVE STATE - CAROUSEL */}
                    {state === 'ACTIVE' && insights.length > 0 && (
                        <motion.div
                            key={`insight-${currentIndex}`}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.4 }}
                            className="space-y-3"
                        >
                            <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 min-h-[40px]">
                                {insights[currentIndex]}
                            </p>

                        </motion.div>
                    )}

                    {state === 'ERROR' && (
                        <motion.div
                            key="error"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                        >
                            <p className="text-sm text-rose-500 italic">
                                {insights[0] || "Intelligence provider unavailable."}
                            </p>
                            <button
                                onClick={() => setState('IDLE')}
                                className="mt-2 text-xs font-medium text-zinc-400 hover:text-zinc-600 underline"
                            >
                                Try Again
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </section>
    );
}
