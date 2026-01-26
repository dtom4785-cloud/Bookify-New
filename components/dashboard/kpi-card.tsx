"use client";

import { GlassCard } from "@/components/ui/glass-card";
import { AreaChart, Area, ResponsiveContainer } from 'recharts';

import { Sparkles } from "lucide-react";

interface KPICardProps {
    title: string;
    amount: string;
    change: string;
    data: any[];
    color: string;
    aiInsight?: string;
}

export function KPICard({ title, amount, change, data, color, aiInsight }: KPICardProps) {
    const isPositive = !change.startsWith('-');

    const gradientId = `gradient-${title.replace(/\s+/g, '-')}`;

    return (
        <div className="relative group h-40 w-full rounded-2xl p-[1px] overflow-hidden transition-all duration-300">
            {/* Moving Glow Border (Visible on Hover) */}
            <div className="absolute inset-[-50%] bg-[conic-gradient(from_0deg,transparent_0_340deg,rgba(59,130,246,0.8)_360deg)] animate-[spin_4s_linear_infinite] opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

            {/* Main Content Card */}
            <GlassCard className="relative h-full w-full flex flex-col overflow-hidden bg-white/90 dark:bg-black/90 backdrop-blur-xl border border-black/5 dark:border-white/5 !p-0">
                <div className="p-6 relative z-10">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">{title}</p>
                            <h3 className="text-2xl font-bold mt-1 text-foreground">{amount}</h3>
                        </div>
                        <span className={`text-sm font-semibold ${isPositive ? 'text-zinc-800 dark:text-zinc-200' : 'text-zinc-500 dark:text-zinc-400'}`}>
                            {change}
                        </span>
                    </div>

                    {/* AI Insight (Reveals on Hover) */}
                    {aiInsight && (
                        <div className="absolute top-12 right-6 opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-2 group-hover:translate-y-0 z-20">
                            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50/80 dark:bg-blue-900/30 backdrop-blur-md border border-blue-200/50 dark:border-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.4)]">
                                <Sparkles size={12} className="text-blue-600 dark:text-blue-400 animate-pulse" fill="currentColor" />
                                <span className="text-[10px] font-semibold text-blue-700 dark:text-blue-300">
                                    {aiInsight}
                                </span>
                            </div>
                        </div>
                    )}
                </div>

                <div className="absolute bottom-0 left-0 right-0 h-20 opacity-80 pointer-events-none z-0">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={data}>
                            <defs>
                                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor={color} stopOpacity={0.2} />
                                    <stop offset="95%" stopColor={color} stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <Area
                                type="monotone"
                                dataKey="value"
                                stroke={color}
                                strokeWidth={2}
                                fill={`url(#${gradientId})`}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </GlassCard>
        </div>
    );
}
