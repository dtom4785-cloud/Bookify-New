"use client";

import { GlassCard } from "@/components/ui/glass-card";
import { GlassButton } from "@/components/ui/glass-button";
import { useState } from "react";
import { Search, Filter, Plus, ArrowUpRight, MoreHorizontal, CheckCircle2, Circle, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

// Mock Data from Image
// Mock Data from Image - Initially Empty as requested
const SUBSCRIPTIONS: any[] = []; // User adds them later

export default function SubscriptionsAddPage() {
    const [viewMode, setViewMode] = useState<'List' | 'Grid' | 'Calendar'>('List');
    const [isViewMenuOpen, setIsViewMenuOpen] = useState(false);

    return (
        <div className="space-y-6 pb-20">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div className="flex gap-4">
                    <div className="relative">
                        <GlassButton
                            onClick={() => setIsViewMenuOpen(!isViewMenuOpen)}
                            className="bg-white text-black hover:bg-gray-50 border border-black/5 dark:bg-zinc-900 dark:text-white dark:border-white/5 w-32 justify-between"
                        >
                            <div className="flex items-center gap-2">
                                <span className="w-4 h-4 rounded border border-current flex items-center justify-center text-[10px]">{viewMode[0]}</span> {viewMode} View
                            </div>
                            <ChevronDown size={14} className="opacity-50" />
                        </GlassButton>

                        {isViewMenuOpen && (
                            <div className="absolute top-full left-0 mt-2 w-40 bg-white dark:bg-zinc-900 border border-black/10 dark:border-white/10 rounded-xl shadow-xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                                {['List', 'Grid', 'Calendar'].map((mode) => (
                                    <button
                                        key={mode}
                                        onClick={() => { setViewMode(mode as any); setIsViewMenuOpen(false); }}
                                        className="w-full text-left px-4 py-2 text-sm hover:bg-black/5 dark:hover:bg-white/5 flex items-center gap-2"
                                    >
                                        <span className={cn("w-2 h-2 rounded-full", viewMode === mode ? "bg-blue-500" : "bg-transparent")} />
                                        {mode} View
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                    <GlassButton className="bg-white text-muted-foreground hover:bg-gray-50 border border-black/5 dark:bg-zinc-900 dark:border-white/5">
                        <ArrowUpRight size={16} className="mr-2" /> Sort by
                    </GlassButton>
                    <GlassButton className="bg-white text-muted-foreground hover:bg-gray-50 border border-black/5 dark:bg-zinc-900 dark:border-white/5">
                        <Filter size={16} className="mr-2" /> Filter
                    </GlassButton>
                </div>

                <div className="flex gap-4">
                    <GlassButton className="bg-white text-muted-foreground hover:bg-gray-50 border border-black/5 dark:bg-zinc-900 dark:border-white/5">
                        <ArrowUpRight size={16} className="mr-2" /> Import/Export
                    </GlassButton>
                    <GlassButton className="bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-500/20">
                        <Plus size={16} className="mr-2" /> Add Subscription
                    </GlassButton>
                </div>
            </div>

            {/* List */}
            <GlassCard className="p-0 overflow-hidden">
                <table className="w-full text-sm text-left">
                    <thead className="text-xs text-muted-foreground font-medium bg-black/5 dark:bg-white/5 border-b border-black/5 dark:border-white/5">
                        <tr>
                            <th className="px-6 py-4 w-10">
                                <input type="checkbox" className="rounded border-gray-300 dark:border-zinc-700" />
                            </th>
                            <th className="px-6 py-4 font-normal">Subscription</th>
                            <th className="px-6 py-4 font-normal">Category</th>
                            <th className="px-6 py-4 font-normal">Domain</th>
                            <th className="px-6 py-4 font-normal">Location</th>
                            <th className="px-6 py-4 font-normal">Status</th>
                            <th className="px-6 py-4 text-right"></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-black/5 dark:divide-white/5">
                        {SUBSCRIPTIONS.map((sub) => (
                            <tr key={sub.id} className="hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors group">
                                <td className="px-6 py-4">
                                    <input type="checkbox" className="rounded border-gray-300 dark:border-zinc-700" />
                                </td>
                                <td className="px-6 py-4 font-medium text-foreground">
                                    <div className="flex items-center gap-3">
                                        <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0", sub.color || "bg-gray-100 text-gray-600 dark:bg-zinc-800 dark:text-gray-300")}>
                                            {sub.logo}
                                        </div>
                                        {sub.name}
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-muted-foreground">{sub.category}</td>
                                <td className="px-6 py-4 text-muted-foreground">{sub.domain}</td>
                                <td className="px-6 py-4 text-muted-foreground">{sub.location}</td>
                                <td className="px-6 py-4">
                                    <span className={cn(
                                        "px-2 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 w-fit",
                                        sub.status === 'Pending' ? "bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400" :
                                            sub.status === 'Leads' ? "bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400" :
                                                "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400"
                                    )}>
                                        <span className="w-1.5 h-1.5 rounded-full bg-current" />
                                        {sub.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <button className="text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                                        <MoreHorizontal size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </GlassCard>
        </div>
    );
}
