"use client";

import { useState } from "react";
import { GlassCard } from "@/components/ui/glass-card";
import { GlassButton } from "@/components/ui/glass-button";
import { useRouter } from "next/navigation";
import {
    Activity, RefreshCw, AlertTriangle, Trash2, X, Check
} from "lucide-react";
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LabelList
} from 'recharts';
import { cn } from "@/lib/utils";

// --- MOCK DATA ---
const PRODUCT_AUTOPSY = [
    { id: 1, name: "Eco Tote Bag v2", revenue: 0, cogs: 0, ads: 0, fees: 0, refunds: 0, net: 0, status: 'scale' },
    { id: 2, name: "Ceramic Mug", revenue: 0, cogs: 0, ads: 0, fees: 0, refunds: 0, net: 0, status: 'kill' },
    { id: 3, name: "Linen Shirt", revenue: 0, cogs: 0, ads: 0, fees: 0, refunds: 0, net: 0, status: 'optimize' },
    { id: 4, name: "Canvas Backpack", revenue: 0, cogs: 0, ads: 0, fees: 0, refunds: 0, net: 0, status: 'scale' },
    { id: 5, name: "Laptop Sleeve", revenue: 0, cogs: 0, ads: 0, fees: 0, refunds: 0, net: 0, status: 'kill' },
];

const INVENTORY_DATA = [
    { bucket: '0-30 Days', value: 0, label: 'Fresh', color: '#7c3aed' },
    { bucket: '31-60 Days', value: 0, label: 'Healthy', color: '#8b5cf6' },
    { bucket: '60+ Days', value: 0, label: 'Dead Stock', color: '#a78bfa' },
];

const WATERFALL_CHART_DATA = [
    { name: 'Revenue', uv: 0, pv: 0, fill: '#7c3aed', type: 'positive' },
    { name: 'Cost of Goods', uv: 0, pv: 0, fill: '#8b5cf6', type: 'expense' },
    { name: 'Ad Spend', uv: 0, pv: 0, fill: '#a78bfa', type: 'expense' },
    { name: 'Fees', uv: 0, pv: 0, fill: '#c4b5fd', type: 'expense' },
    { name: 'Shipping', uv: 0, pv: 0, fill: '#ddd6fe', type: 'expense' },
    { name: 'Returns', uv: 0, pv: 0, fill: '#ede9fe', type: 'expense' },
    { name: 'Tax', uv: 0, pv: 0, fill: '#f5f3ff', type: 'expense' },
    { name: 'Net Profit', uv: 0, pv: 0, fill: '#7c3aed', type: 'total' }
];

export default function ProfitAnatomyPage() {
    const router = useRouter();
    const [isSynced, setIsSynced] = useState(true);
    const [isDisconnectOpen, setIsDisconnectOpen] = useState(false);

    const handleDisconnect = () => {
        // Logic to disconnect
        setIsSynced(false);
        setIsDisconnectOpen(false);
    };

    if (!isSynced) {
        return (
            <div className="min-h-screen bg-white dark:bg-zinc-950 flex flex-col items-center justify-center space-y-4">
                <div className="w-16 h-16 bg-zinc-100 dark:bg-zinc-900 rounded-full flex items-center justify-center">
                    <Trash2 size={32} className="text-zinc-400" />
                </div>
                <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Store Disconnected</h1>
                <p className="text-zinc-500 max-w-md text-center">Your Shopify store is no longer synced. Connect a store to view your Profit Anatomy.</p>
                <GlassButton onClick={() => setIsSynced(true)} className="bg-black text-white px-6">
                    Connect Shopify
                </GlassButton>
            </div>
        );
    }

    return (
        <div className="pb-20 space-y-8 text-zinc-900 dark:text-zinc-50 font-sans bg-white dark:bg-zinc-950 min-h-screen relative">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-200 dark:border-zinc-800 pb-6 pt-2">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Profit Anatomy</h1>
                    <p className="text-zinc-500 mt-1">Founders Mode: Revenue to Net Cash Breakdown</p>
                </div>
                <div className="flex gap-2">
                    <GlassButton
                        onClick={() => router.push('/settings/shopify')}
                        className="bg-white dark:bg-zinc-900 border border-zinc-200"
                    >
                        <RefreshCw size={14} className="mr-2" /> Sync Shopify
                    </GlassButton>
                    <GlassButton className="bg-black text-white hover:bg-black/90 dark:bg-zinc-50 dark:text-zinc-900">
                        Download Report
                    </GlassButton>
                </div>
            </div>

            {/* 1. TOP SECTION: Waterfall & Summary */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Visual Waterfall */}
                <div className="lg:col-span-2 p-6 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl shadow-sm h-[420px] flex flex-col">
                    <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                        <Activity size={18} className="text-zinc-600" /> Contribution Margin Waterfall
                    </h3>
                    <div className="flex-1 w-full min-h-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={WATERFALL_CHART_DATA} barSize={40}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" opacity={0.5} />
                                <XAxis
                                    dataKey="name"
                                    axisLine={{ stroke: '#E5E7EB' }}
                                    tickLine={false}
                                    tick={{ fill: '#3F3F46', fontSize: 11, fontWeight: 500 }}
                                    interval={0}
                                />
                                <YAxis hide domain={[0, 110]} />
                                <Tooltip
                                    cursor={{ fill: 'transparent' }}
                                    contentStyle={{ borderRadius: '8px', border: '1px solid #E5E7EB', fontSize: '12px' }}
                                    formatter={(value: any, name: any, props: any) => [`$${value.toFixed(2)}`, props.payload.name]}
                                />
                                <Bar dataKey="pv" stackId="a" fill="transparent" />
                                <Bar dataKey="uv" stackId="a" radius={[4, 4, 4, 4]}>
                                    {WATERFALL_CHART_DATA.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.fill} />
                                    ))}
                                    <LabelList dataKey="uv" position="top" formatter={(v: any) => `$${v}`} style={{ fontSize: '10px', fill: '#6B7280', fontWeight: 600 }} />
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Cash Reality Cards */}
                <div className="space-y-6">
                    <GlassCard className="p-6 bg-indigo-50 dark:bg-indigo-900/10 border border-indigo-100 dark:border-indigo-900/30">
                        <h3 className="font-bold text-indigo-900 dark:text-indigo-400 mb-2">Cash Reality</h3>
                        <p className="text-3xl font-bold tracking-tight tabular-nums text-[#635BFF] dark:text-indigo-300 mb-4">$0</p>
                        <p className="text-sm text-indigo-900 dark:text-indigo-200 leading-relaxed font-medium">
                            "You kept <strong className="text-lg">0 cents</strong> on the dollar. Waiting for data..."
                        </p>
                    </GlassCard>

                    <GlassCard className="p-6 border-zinc-200 dark:border-zinc-800">
                        <h3 className="font-bold text-zinc-900 dark:text-zinc-50 mb-4">Fees Breakdown</h3>
                        <div className="space-y-3">
                            {[
                                { label: 'Shopify Sub', val: 0 },
                                { label: 'Transaction Fees', val: 0 },
                                { label: 'Currency Conversion', val: 0 }
                            ].map((fee) => (
                                <div key={fee.label} className="flex justify-between text-sm border-b border-zinc-100 dark:border-zinc-800 pb-2 last:border-0">
                                    <span className="text-zinc-500">{fee.label}</span>
                                    <span className="font-mono font-medium">${fee.val.toFixed(2)}</span>
                                </div>
                            ))}
                        </div>
                    </GlassCard>
                </div>
            </div>

            {/* 2. PRODUCT TABLE (Bloomberg Style) */}
            <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl shadow-sm overflow-hidden">
                <div className="p-6 border-b border-gray-200 dark:border-zinc-800">
                    <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">Product Profit Breakdown</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-[#FAFAFA] dark:bg-zinc-800/50 text-[11px] uppercase text-zinc-900 font-bold border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-4">Product</th>
                                <th className="px-6 py-4 text-right">Revenue</th>
                                <th className="px-6 py-4 text-right">Cost of Goods</th>
                                <th className="px-6 py-4 text-right">Ad Spend</th>
                                <th className="px-6 py-4 text-right">Fees/Ref</th>
                                <th className="px-6 py-4 text-right">Net Profit</th>
                                <th className="px-6 py-4 text-right">Verdict</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-zinc-800">
                            {PRODUCT_AUTOPSY.map((row) => (
                                <tr key={row.id} className="hover:bg-gray-50 dark:hover:bg-zinc-800/50 transition-colors group">
                                    <td className="px-6 py-4 font-semibold text-zinc-900 dark:text-zinc-100">{row.name}</td>
                                    <td className="px-6 py-4 text-right tabular-nums font-mono text-zinc-900 dark:text-zinc-300 font-medium">${row.revenue.toLocaleString()}</td>
                                    <td className="px-6 py-4 text-right tabular-nums font-mono text-zinc-500">-${row.cogs.toLocaleString()}</td>
                                    <td className="px-6 py-4 text-right tabular-nums font-mono text-zinc-500">-${row.ads.toLocaleString()}</td>
                                    <td className="px-6 py-4 text-right tabular-nums font-mono text-zinc-500">-${(row.fees + row.refunds).toLocaleString()}</td>
                                    <td className="px-6 py-4 text-right tabular-nums font-bold font-mono">
                                        <span className={row.net > 0 ? "text-[#635BFF] font-bold" : "text-rose-600 font-bold"}>
                                            ${row.net.toLocaleString()}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <span className={cn(
                                            "px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider border",
                                            row.status === 'scale' ? "bg-indigo-50 text-indigo-700 border-indigo-100" :
                                                row.status === 'kill' ? "bg-rose-50 text-rose-800 border-rose-100" :
                                                    "bg-slate-100 text-slate-700 border-slate-200"
                                        )}>
                                            {row.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* 3. INVENTORY & ADS GRID */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Ad Efficiency - Empty State until connected */}
                <GlassCard className="p-6 col-span-1 md:col-span-2 flex flex-col justify-between">
                    <div>
                        <div className="flex justify-between items-start mb-1">
                            <h3 className="font-bold text-zinc-900 dark:text-zinc-50">Ad Efficiency</h3>
                        </div>
                        <p className="text-sm text-zinc-500 mb-8">Revenue vs Real Profit by Channel</p>

                        <div className="flex flex-col items-center justify-center py-8 text-center bg-zinc-50 dark:bg-zinc-800/30 rounded-lg border border-zinc-100 dark:border-zinc-800 border-dashed">
                            <div className="w-12 h-12 bg-zinc-200 dark:bg-zinc-800 rounded-full flex items-center justify-center mb-3">
                                <Activity className="text-zinc-400" size={20} />
                            </div>
                            <h4 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">No ad data connected</h4>
                            <p className="text-xs text-zinc-500 max-w-xs mt-1">Connect your ad platforms (Meta, Google, TikTok) to see ROAS and Profit analysis here.</p>
                            <button className="mt-4 text-xs font-bold text-blue-600 hover:underline">Connect Ad Account</button>
                        </div>
                    </div>
                </GlassCard>
            </div>

            {/* Disconnect Modal Overlay */}
            {isDisconnectOpen && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-xl shadow-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden transform transition-all scale-100">
                        <div className="p-6">
                            <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 mb-2">Disconnect Store?</h2>
                            <p className="text-sm text-zinc-500 mb-6">
                                Are you sure you want to disconnect? This will stop syncing all financial data from Shopify immediately.
                            </p>
                            <div className="flex justify-end gap-3">
                                <button
                                    onClick={() => setIsDisconnectOpen(false)}
                                    className="px-4 py-2 text-sm font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 rounded-lg transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleDisconnect}
                                    className="px-4 py-2 text-sm font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-sm transition-colors"
                                >
                                    Yes, Disconnect
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
