"use client";

import { useState, useEffect } from "react";
import { GlassCard } from "@/components/ui/glass-card";
import { GlassButton } from "@/components/ui/glass-button";
import { supabase } from "@/lib/supabase";
import { calculateProfitMetrics, calculateCashFlow, enrichTransactions } from "@/lib/profit-engine";
import { ArrowUpRight, ArrowDownRight, TrendingUp, DollarSign, Activity, AlertTriangle, Sliders } from "lucide-react";
import { cn } from "@/lib/utils";

export default function WeeklyReviewPage() {
    const [isLoading, setIsLoading] = useState(true);
    const [metrics, setMetrics] = useState<any>(null);
    const [cashFlow, setCashFlow] = useState<any>(null);
    const [rawTransactions, setRawTransactions] = useState<any[]>([]);

    // Scenario Simulator State
    const [simAdSpend, setSimAdSpend] = useState(0); // Multiplier %
    const [simRefundRate, setSimRefundRate] = useState(0); // Additive %

    useEffect(() => {
        const loadData = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) return;

            const { data } = await supabase
                .from('transactions')
                .select('*')
                .eq('user_id', session.user.id)
                .order('date', { ascending: false });

            if (data) {
                setRawTransactions(data);
                const enriched = enrichTransactions(data);
                setMetrics(calculateProfitMetrics(enriched));
                // Mock Bank Balance for MVP
                setCashFlow(calculateCashFlow(enriched, 24500.00));
            }
            setIsLoading(false);
        };
        loadData();
    }, []);

    // Derived Metrics based on Simulation
    const simulatedMetrics = metrics ? {
        ...metrics,
        adSpend: metrics.adSpend * (1 + simAdSpend / 100),
        netRevenue: metrics.grossRevenue * (1 - (0.05 + simRefundRate / 100)), // Base 5% refund + sim
        // Recalculate Net Profit roughly for sim
        netProfit: (metrics.grossRevenue * (1 - (0.05 + simRefundRate / 100)))
            - metrics.cogs
            - (metrics.adSpend * (1 + simAdSpend / 100))
            - metrics.operatingExpenses
    } : null;

    if (isLoading) return <div className="p-8">Loading CFO Engine...</div>;
    if (!metrics || !simulatedMetrics) return <div className="p-8">No data found.</div>;

    const profitDiff = simulatedMetrics.netProfit - metrics.netProfit;

    return (
        <div className="pb-20 space-y-8">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Weekly Operator Review</h1>
                    <p className="text-muted-foreground mt-1">Founders Mode: Financial Health & Strategy</p>
                </div>
                <div className="flex gap-2">
                    <GlassButton className="bg-black text-white hover:bg-zinc-800 dark:bg-white dark:text-black">
                        Download Weekly Report
                    </GlassButton>
                </div>
            </div>

            {/* 1. KEY QUESTION: "Did we make money?" */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <GlassCard className="p-6 border-l-4 border-l-emerald-500">
                    <h3 className="text-sm font-bold uppercase text-muted-foreground mb-4">True Net Profit</h3>
                    <div className="flex items-baseline gap-2">
                        <span className="text-4xl font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
                            ${metrics.netProfit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                        {metrics.netProfit > 0 ? (
                            <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded text-xs font-bold">Safe</span>
                        ) : (
                            <span className="text-rose-600 bg-rose-50 px-2 py-0.5 rounded text-xs font-bold">Burn</span>
                        )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                        After all fees, ads, COGS, and taxes.
                    </p>
                </GlassCard>

                <GlassCard className="p-6 border-l-4 border-l-blue-500">
                    <h3 className="text-sm font-bold uppercase text-muted-foreground mb-4">Contribution Margin</h3>
                    <div className="flex items-baseline gap-2">
                        <span className="text-4xl font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
                            ${metrics.contributionMargin.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </span>
                        <span className="text-sm font-medium text-blue-600">
                            {metrics.contributionMarginPercent.toFixed(1)}%
                        </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                        Profit generated before fixed OpEx.
                    </p>
                </GlassCard>

                <GlassCard className="p-6 border-l-4 border-l-amber-500">
                    <h3 className="text-sm font-bold uppercase text-muted-foreground mb-4">Cash Available</h3>
                    <div className="flex items-baseline gap-2">
                        <span className="text-4xl font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
                            ${cashFlow.availableCash.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </span>
                    </div>
                    <p className="text-xs text-zinc-500 mt-2">
                        Liquid cash after setting aside <span className="text-amber-600 font-bold">${cashFlow.taxLiability.toFixed(0)}</span> for Tax/VAT.
                    </p>
                </GlassCard>
            </div>

            {/* 2. PLAIN ENGLISH ENGINE */}
            <div className="p-6 bg-zinc-50 dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <h3 className="text-lg font-bold mb-3 flex items-center gap-2">
                    <Activity size={20} className="text-indigo-600" /> CFO Insights
                </h3>
                <div className="space-y-2 text-zinc-700 dark:text-zinc-300">
                    <p>
                        "You made <strong className="text-emerald-600">${metrics.netProfit.toLocaleString()}</strong> profit this week.
                        Your ROAS is <strong>{metrics.roas.toFixed(2)}x</strong>, which is {metrics.roas > 3 ? 'excellent' : 'below target'}.
                    </p>
                    <p>
                        However, you have <strong>${cashFlow.taxLiability.toLocaleString()}</strong> in accumulated VAT liability. Ensure this is ring-fenced."
                    </p>
                </div>
            </div>

            {/* 3. SCENARIO SIMULATOR */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1">
                    <GlassCard className="p-6 h-full bg-zinc-900 text-white dark:bg-zinc-950">
                        <div className="flex items-center gap-2 mb-6">
                            <Sliders size={20} className="text-indigo-400" />
                            <h3 className="font-bold">Scenario Simulator</h3>
                        </div>

                        <div className="space-y-8">
                            <div>
                                <div className="flex justify-between text-sm mb-2">
                                    <label>Scale Ad Spend</label>
                                    <span className="font-mono text-indigo-400">{simAdSpend > 0 ? '+' : ''}{simAdSpend}%</span>
                                </div>
                                <input
                                    type="range" min="-50" max="100" step="10"
                                    value={simAdSpend}
                                    onChange={(e) => setSimAdSpend(Number(e.target.value))}
                                    className="w-full accent-indigo-500 h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer"
                                />
                            </div>

                            <div>
                                <div className="flex justify-between text-sm mb-2">
                                    <label>Refund Rate Impact</label>
                                    <span className="font-mono text-rose-400">+{simRefundRate}%</span>
                                </div>
                                <input
                                    type="range" min="0" max="10" step="0.5"
                                    value={simRefundRate}
                                    onChange={(e) => setSimRefundRate(Number(e.target.value))}
                                    className="w-full accent-rose-500 h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer"
                                />
                            </div>
                        </div>

                        <div className="mt-8 pt-8 border-t border-zinc-800">
                            <p className="text-xs text-zinc-400 uppercase tracking-wider mb-2">Simulated Net Profit</p>
                            <div className="flex items-center gap-3">
                                <span className="text-3xl font-bold tabular-nums">
                                    ${simulatedMetrics.netProfit.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                                </span>
                                <span className={cn("text-xs font-bold px-2 py-1 rounded", profitDiff >= 0 ? "bg-emerald-900 text-emerald-400" : "bg-rose-900 text-rose-400")}>
                                    {profitDiff >= 0 ? '+' : ''}{profitDiff.toLocaleString(undefined, { maximumFractionDigits: 0 })} impact
                                </span>
                            </div>
                        </div>
                    </GlassCard>
                </div>

                <div className="lg:col-span-2">
                    <GlassCard className="p-6 h-full">
                        <h3 className="font-bold mb-6">Product Performance (Mocked)</h3>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="text-xs uppercase text-zinc-500 bg-zinc-50 dark:bg-zinc-800/50">
                                    <tr>
                                        <th className="px-4 py-2">Product</th>
                                        <th className="px-4 py-2 text-right">Revenue</th>
                                        <th className="px-4 py-2 text-right">Margin</th>
                                        <th className="px-4 py-2 text-right">Refunds</th>
                                        <th className="px-4 py-2">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    <tr>
                                        <td className="px-4 py-3 font-medium">Eco Tote Bag v2</td>
                                        <td className="px-4 py-3 text-right">$12,450</td>
                                        <td className="px-4 py-3 text-right text-emerald-600 font-bold">62%</td>
                                        <td className="px-4 py-3 text-right text-zinc-500">2.1%</td>
                                        <td className="px-4 py-3"><span className="text-emerald-700 bg-emerald-50 px-2 py-1 rounded text-xs font-bold uppercase">Scale</span></td>
                                    </tr>
                                    <tr>
                                        <td className="px-4 py-3 font-medium">Ceramic Mug</td>
                                        <td className="px-4 py-3 text-right">$3,200</td>
                                        <td className="px-4 py-3 text-right text-amber-600 font-bold">18%</td>
                                        <td className="px-4 py-3 text-right text-rose-500 font-bold">12%</td>
                                        <td className="px-4 py-3"><span className="text-rose-700 bg-rose-50 px-2 py-1 rounded text-xs font-bold uppercase">Kill</span></td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </GlassCard>
                </div>
            </div>
        </div>
    );
}
