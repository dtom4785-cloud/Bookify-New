"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Sparkles, TrendingUp, TrendingDown, ChevronRight, Zap, Target, ArrowRight } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { cn } from "@/lib/utils";
import { useState } from "react";

interface InsightPanelProps {
    isOpen: boolean;
    onClose: () => void;
    data: any; // Using the analytics object structure from parent
}

export function InsightPanel({ isOpen, onClose, data }: InsightPanelProps) {
    const [prompt, setPrompt] = useState("");
    const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'assistant', content: string }[]>([]);
    const [isChatLoading, setIsChatLoading] = useState(false);

    if (!data) return null;

    const formatCurrency = (amount: number) => {
        return `$${Math.abs(amount).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
    };

    const handleSend = async () => {
        if (!prompt.trim() || isChatLoading) return;

        const userMsg = prompt.trim();
        setPrompt("");
        setChatHistory(prev => [...prev, { role: 'user', content: userMsg }]);
        setIsChatLoading(true);

        try {
            const res = await fetch('/api/ai/insight', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt: userMsg })
            });

            if (res.ok) {
                const data = await res.json();
                setChatHistory(prev => [...prev, { role: 'assistant', content: data.reply }]);
            } else {
                setChatHistory(prev => [...prev, { role: 'assistant', content: "I'm having trouble accessing the server right now." }]);
            }
        } catch (error) {
            setChatHistory(prev => [...prev, { role: 'assistant', content: "Something went wrong. Please try again." }]);
        } finally {
            setIsChatLoading(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/40 backdrop-blur-md z-[9998]"
                    />

                    {/* Panel */}
                    <motion.div
                        initial={{ x: "100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "100%" }}
                        transition={{ type: "spring", damping: 30, stiffness: 300 }}
                        className="fixed top-2 right-2 bottom-2 w-[480px] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl z-[9999] flex flex-col overflow-hidden"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-6 py-5 border-b border-zinc-100 dark:border-zinc-800/50">
                            <div className="flex items-center gap-2">
                                <div className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-900/20">
                                    <Sparkles size={14} className="text-emerald-600 dark:text-emerald-400" />
                                </div>
                                <div>
                                    <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Financial Intelligence</h2>
                                    <p className="text-xs text-zinc-500">Real-time analysis & chat</p>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-2 -mr-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-600 transition-colors"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        {/* Content Scrollable Area */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-8">

                            {/* Section 1: Core Insight Summary (Only show if no chat yet or keep as header?) - Keeping it always for context */}
                            <section>
                                <div className="flex items-baseline gap-3 mb-2">
                                    <h3 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                                        {data.profitMargin.toFixed(1)}%
                                    </h3>
                                    <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                                        Profit Margin
                                    </span>
                                </div>
                                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-sm">
                                    Your margin is trending <span className="font-semibold text-zinc-900 dark:text-zinc-200">above average</span> for this period.
                                    Operational efficiency has improved by reducing overhead costs relative to revenue growth.
                                </p>
                            </section>

                            <hr className="border-t border-zinc-100 dark:border-zinc-800/50" />

                            {/* Section 2: Supporting Analytics (Micro Charts) */}
                            <section className="space-y-6">
                                <div>
                                    <div className="flex items-center justify-between mb-3">
                                        <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Revenue vs Costs</h4>
                                        <div className="flex gap-2">
                                            <div className="flex items-center gap-1.5">
                                                <span className="h-2 w-2 rounded-full bg-indigo-500"></span>
                                                <span className="text-[10px] text-zinc-500 font-medium">Income</span>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <span className="h-2 w-2 rounded-full bg-rose-500"></span>
                                                <span className="text-[10px] text-zinc-500 font-medium">Expenses</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="h-24 w-full bg-zinc-50 dark:bg-zinc-800/50 rounded-lg p-2 border border-zinc-100 dark:border-zinc-800/50">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <AreaChart data={data.dailyData}>
                                                <defs>
                                                    <linearGradient id="gradientRev" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                                    </linearGradient>
                                                </defs>
                                                <Tooltip
                                                    contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
                                                    labelStyle={{ display: 'none' }}
                                                    formatter={(value, name) => [formatCurrency(Number(value)), name === 'income' ? 'Revenue' : 'Expense']}
                                                />
                                                <Area type="monotone" dataKey="income" stroke="#6366f1" strokeWidth={1.5} fill="url(#gradientRev)" isAnimationActive={true} />
                                                <Area type="monotone" dataKey="expense" stroke="#f43f5e" strokeWidth={1.5} fill="transparent" isAnimationActive={true} strokeDasharray="3 3" />
                                            </AreaChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                            </section>

                            <hr className="border-t border-zinc-100 dark:border-zinc-800/50" />

                            {/* Chat Area */}
                            <div className="space-y-4">
                                <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 flex items-center gap-2">
                                    <Zap size={12} className="text-amber-500" />
                                    AI Assist
                                </h4>

                                <div className="space-y-4">
                                    {chatHistory.length === 0 && (
                                        <div className="p-3 bg-zinc-50 dark:bg-zinc-800/30 rounded-lg border border-zinc-100 dark:border-zinc-800/50 text-xs text-zinc-600 dark:text-zinc-400">
                                            <p>Ask me about your spending trends, tax liability, or specific transactions. I have full access to your current session data.</p>
                                        </div>
                                    )}

                                    {chatHistory.map((msg, i) => (
                                        <div key={i} className={cn("flex gap-3", msg.role === 'user' ? "justify-end" : "justify-start")}>
                                            <div className={cn(
                                                "max-w-[85%] p-3 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap",
                                                msg.role === 'user'
                                                    ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 rounded-br-none"
                                                    : "bg-transparent text-zinc-700 dark:text-zinc-300 px-0"
                                            )}>
                                                {msg.content}
                                            </div>
                                        </div>
                                    ))}

                                    {isChatLoading && (
                                        <div className="flex justify-start px-1 py-2">
                                            <p className="text-xs font-semibold bg-gradient-to-r from-zinc-900 via-zinc-400 to-zinc-900 bg-[length:200%_auto] animate-gradient bg-clip-text text-transparent">
                                                Bookify is thinking...
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Footer Input */}
                        <div className="p-4 bg-zinc-50/50 dark:bg-zinc-900 border-t border-zinc-100 dark:border-zinc-800 text-center">
                            <div className="relative group">
                                <input
                                    type="text"
                                    placeholder="Ask for deeper analysis..."
                                    className="w-full bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg pl-3 pr-10 py-2.5 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-shadow"
                                    value={prompt}
                                    onChange={(e) => setPrompt(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                />
                                <button
                                    onClick={handleSend}
                                    disabled={!prompt.trim() || isChatLoading}
                                    className="absolute right-2 top-2 p-0.5 text-zinc-400 group-focus-within:text-indigo-600 transition-colors disabled:opacity-50"
                                >
                                    <ArrowRight size={14} />
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
