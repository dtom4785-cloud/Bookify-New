"use client";

import { GlassCard } from "@/components/ui/glass-card";
import { cn } from "@/lib/utils";

interface SmallStatCardProps {
    title: string;
    amount: string;
    change: string;
}

export function SmallStatCard({ title, amount, change }: SmallStatCardProps) {
    const isPositive = !change.startsWith('-');
    return (
        <GlassCard className="flex flex-col justify-between p-5 h-full">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{title}</p>
            <div className="flex items-end justify-between mt-2">
                <h3 className="text-xl font-bold text-foreground">{amount}</h3>
                <span className={cn("text-xs font-bold px-1.5 py-0.5 rounded-full", isPositive ? "text-zinc-800 bg-zinc-200 dark:text-zinc-200 dark:bg-zinc-800" : "text-zinc-500 bg-zinc-100 dark:text-zinc-400 dark:bg-zinc-800/50")}>
                    {change}
                </span>
            </div>
        </GlassCard>
    );
}
