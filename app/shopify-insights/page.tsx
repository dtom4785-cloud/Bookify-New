"use client";

import { useState, useEffect } from "react";
import { GlassCard } from "@/components/ui/glass-card";
import { GlassButton } from "@/components/ui/glass-button";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
    Activity, RefreshCw, AlertTriangle, Trash2, X, Check, Loader2, TrendingUp, TrendingDown, DollarSign
} from "lucide-react";
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LabelList
} from 'recharts';
import { cn } from "@/lib/utils";

export default function ProfitAnatomyPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(true);
    const [isSyncing, setIsSyncing] = useState(false);
    const [isSynced, setIsSynced] = useState(true);
    const [isDisconnectOpen, setIsDisconnectOpen] = useState(false);

    // Financial States
    const [metrics, setMetrics] = useState({
        revenue: 0,
        fees: 0,
        tax: 0,
        netProfit: 0,
        margin: 0
    });

    const [waterfallData, setWaterfallData] = useState<any[]>([]);
    const [recentTransactions, setRecentTransactions] = useState<any[]>([]);

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                router.push('/login');
                return;
            }

            // Check if store is connected
            const { data: store } = await supabase
                .from('shopify_stores')
                .select('*')
                .eq('user_id', user.id)
                .single();

            if (!store) {
                setIsSynced(false);
                setIsLoading(false);
                return;
            }

            // Fetch last 30 days of transactions
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

            const { data: transactions, error } = await supabase
                .from('transactions')
                .select('*')
                .eq('user_id', user.id)
                .gte('date', thirtyDaysAgo.toISOString())
                .order('date', { ascending: false });

            if (error) throw error;

            // Aggregate Data
            let totalRev = 0;
            let totalFees = 0;
            let totalTax = 0;

            transactions?.forEach(tx => {
                if (tx.type === 'income') totalRev += tx.amount;
                if (tx.type === 'expense' && tx.category === 'Shopify Fees') totalFees += tx.amount;
                if (tx.type === 'tax_liability') totalTax += tx.amount;
            });

            const net = totalRev - totalFees - totalTax;
            const margin = totalRev > 0 ? (net / totalRev) * 100 : 0;

            setMetrics({
                revenue: totalRev,
                fees: totalFees,
                tax: totalTax,
                netProfit: net,
                margin: margin
            });

            setRecentTransactions(transactions?.slice(0, 5) || []);

            // Prepare Waterfall
            setWaterfallData([
                { name: 'Revenue', value: totalRev, fill: '#635BFF' },
                { name: 'Fees', value: totalFees, fill: '#ff4d4d' },
                { name: 'Tax', value: totalTax, fill: '#ff944d' },
                { name: 'Net Profit', value: net, fill: '#22c55e' }
            ]);

            setIsSynced(true);
        } catch (err) {
            console.error('Error fetching insights:', err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleSync = async () => {
        setIsSyncing(true);
        try {
            const res = await fetch('/api/shopify/sync', { method: 'POST' });
            if (res.ok) {
                await fetchData();
            }
        } catch (err) {
            console.error('Sync failed:', err);
        } finally {
            setIsSyncing(false);
        }
    };

    const handleDisconnect = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            await supabase.from('shopify_stores').delete().eq('user_id', user?.id);
            setIsSynced(false);
            setIsDisconnectOpen(false);
        } catch (err) {
            console.error('Disconnect failed:', err);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white dark:bg-zinc-950">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
                    <p className="text-zinc-500 font-medium">Analyzing your profit anatomy...</p>
                </div>
            </div>
        );
    }

    if (!isSynced) {
        return (
            <div className="min-h-screen bg-white dark:bg-zinc-950 flex flex-col items-center justify-center space-y-4 px-6">
                <div className="w-20 h-20 bg-zinc-100 dark:bg-zinc-900 rounded-3xl flex items-center justify-center border border-zinc-200 dark:border-zinc-800 rotate-3">
                    <Trash2 size={40} className="text-zinc-400 -rotate-3" />
                </div>
                <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50 tracking-tight">Connect your business</h1>
                <p className="text-zinc-500 max-w-sm text-center leading-relaxed">Your Shopify store is not connected. Connect now to see real-time profit insights and contribution margins.</p>
                <GlassButton
                    onClick={() => router.push('/onboarding')}
                    className="bg-black text-white px-8 py-3 dark:bg-white dark:text-black mt-4 shadow-xl shadow-black/10"
                >
                    Connect Shopify
                </GlassButton>
            </div>
        );
    }

    return (
        <div className="pb-20 space-y-8 text-zinc-900 dark:text-zinc-50 font-sans bg-white dark:bg-zinc-950 min-h-screen relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-gray-100 dark:border-zinc-800 pb-8 pt-6">
                <div>
                    <div className="flex items-center gap-2 text-indigo-600 font-bold text-xs uppercase tracking-widest mb-2">
                        <Activity size={14} /> Real-time Analysis
                    </div>
                    <h1 className="text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-white">Profit Anatomy</h1>
                    <p className="text-zinc-500 mt-2 font-medium">Contribution Margin Waterfall & Net Cash Reality</p>
                </div>
                <div className="flex gap-3">
                    <GlassButton
                        onClick={handleSync}
                        disabled={isSyncing}
                        className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm"
                    >
                        {isSyncing ? <Loader2 size={14} className="mr-2 animate-spin" /> : <RefreshCw size={14} className="mr-2" />}
                        {isSyncing ? 'Syncing...' : 'Sync Shopify'}
                    </GlassButton>
                    <GlassButton className="bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-600/20 border-0">
                        Generate Audit
                    </GlassButton>
                </div>
            </div>

            {/* 1. TOP SECTION: Waterfall & Summary */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Visual Waterfall */}
                <div className="lg:col-span-2 p-8 bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 rounded-2xl shadow-sm h-[450px] flex flex-col relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-5">
                        <Activity size={120} />
                    </div>
                    <h3 className="text-xl font-bold mb-8 flex items-center gap-2">
                        Contribution Waterfall
                    </h3>
                    <div className="flex-1 w-full min-h-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={waterfallData} barSize={60}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" opacity={0.3} />
                                <XAxis
                                    dataKey="name"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#71717A', fontSize: 12, fontWeight: 600 }}
                                />
                                <YAxis hide />
                                <Tooltip
                                    cursor={{ fill: 'rgba(99, 91, 255, 0.05)' }}
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', padding: '12px' }}
                                    formatter={(value: any) => [`$${value.toLocaleString()}`, 'Amount']}
                                />
                                <Bar dataKey="value" radius={[8, 8, 8, 8]}>
                                    {waterfallData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.fill} />
                                    ))}
                                    <LabelList dataKey="value" position="top" formatter={(v: any) => `$${v.toLocaleString()}`} style={{ fontSize: '13px', fill: '#18181B', fontWeight: 700 }} />
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Cash Reality Cards */}
                <div className="space-y-6">
                    <div className="p-8 bg-indigo-600 rounded-3xl text-white shadow-2xl shadow-indigo-600/30 relative overflow-hidden group">
                        <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500" />
                        <h3 className="font-bold text-indigo-100 mb-4 text-sm uppercase tracking-widest">Cash Reality</h3>
                        <p className="text-5xl font-black tracking-tighter tabular-nums mb-6">
                            ${metrics.netProfit.toLocaleString()}
                        </p>
                        <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-md">
                            <p className="text-sm text-indigo-50 leading-relaxed">
                                You kept <strong className="text-white text-lg">{metrics.margin.toFixed(1)}%</strong> of every dollar earned in the last 30 days.
                            </p>
                        </div>
                    </div>

                    <GlassCard className="p-8 border-gray-100 dark:border-zinc-800 rounded-3xl">
                        <h3 className="font-bold text-zinc-900 dark:text-zinc-50 mb-6 flex justify-between items-center">
                            Expense Leakage
                            <AlertTriangle size={18} className="text-amber-500" />
                        </h3>
                        <div className="space-y-4">
                            {[
                                { label: 'Shopify Fees', val: metrics.fees, color: 'text-rose-500' },
                                { label: 'Tax Reserves', val: metrics.tax, color: 'text-amber-500' },
                            ].map((fee) => (
                                <div key={fee.label} className="flex justify-between items-center group cursor-default">
                                    <div>
                                        <p className="text-xs font-bold text-zinc-400 uppercase tracking-tighter mb-1">{fee.label}</p>
                                        <p className={cn("text-lg font-bold font-mono", fee.color)}>-${fee.val.toLocaleString()}</p>
                                    </div>
                                    <div className="w-10 h-10 rounded-full bg-zinc-50 dark:bg-zinc-800 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <TrendingDown size={14} className={fee.color} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </GlassCard>
                </div>
            </div>

            {/* 2. RECENT ACTIVITY */}
            <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 rounded-3xl shadow-sm overflow-hidden">
                <div className="p-8 border-b border-gray-50 dark:border-zinc-800 flex justify-between items-center">
                    <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">Pulse Log</h3>
                    <span className="text-xs font-bold px-3 py-1 bg-green-50 text-green-600 rounded-full uppercase tracking-widest">Sync Active</span>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-[#FAFAFA] dark:bg-zinc-800/50 text-[10px] uppercase text-zinc-500 font-bold tracking-widest">
                            <tr>
                                <th className="px-8 py-5">Source</th>
                                <th className="px-8 py-5">Date</th>
                                <th className="px-8 py-5 text-right">Amount</th>
                                <th className="px-8 py-5 text-right">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-zinc-800">
                            {recentTransactions.map((tx) => (
                                <tr key={tx.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors group">
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-3">
                                            <div className={cn(
                                                "w-10 h-10 rounded-xl flex items-center justify-center",
                                                tx.type === 'income' ? "bg-green-100 text-green-600" : "bg-rose-100 text-rose-600"
                                            )}>
                                                {tx.type === 'income' ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
                                            </div>
                                            <div>
                                                <p className="font-bold text-zinc-900 dark:text-zinc-100">{tx.description}</p>
                                                <p className="text-xs text-zinc-400 font-medium">{tx.category}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6 text-zinc-500 font-medium">
                                        {new Date(tx.date).toLocaleDateString()}
                                    </td>
                                    <td className="px-8 py-6 text-right tabular-nums">
                                        <span className={cn(
                                            "font-black text-lg",
                                            tx.type === 'income' ? "text-indigo-600" : "text-rose-600"
                                        )}>
                                            {tx.type === 'income' ? '+' : '-'}${tx.amount.toLocaleString()}
                                        </span>
                                    </td>
                                    <td className="px-8 py-6 text-right">
                                        <span className={cn(
                                            "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border",
                                            tx.status === 'completed' ? "bg-green-50 text-green-700 border-green-100" : "bg-amber-50 text-amber-700 border-amber-100"
                                        )}>
                                            {tx.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                            {recentTransactions.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="px-8 py-20 text-center text-zinc-400 font-medium italic">
                                        Waiting for the first heartbeat of data...
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Disconnect Control */}
            <div className="pt-20 flex justify-center">
                <button
                    onClick={() => setIsDisconnectOpen(true)}
                    className="text-xs font-bold text-rose-500 hover:text-rose-600 opacity-50 hover:opacity-100 transition-all flex items-center gap-1"
                >
                    <X size={14} /> Disconnect Shopify Store
                </button>
            </div>

            {/* Disconnect Modal */}
            {isDisconnectOpen && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-zinc-900 w-full max-w-sm rounded-[32px] shadow-2xl overflow-hidden p-10 text-center">
                        <div className="w-16 h-16 bg-rose-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
                            <AlertTriangle size={32} className="text-rose-500" />
                        </div>
                        <h2 className="text-2xl font-black text-zinc-900 dark:text-zinc-50 mb-3 tracking-tighter">Are you sure?</h2>
                        <p className="text-zinc-500 mb-8 font-medium">
                            This will sever the connection and halt all real-time financial tracking.
                        </p>
                        <div className="flex flex-col gap-3">
                            <button
                                onClick={handleDisconnect}
                                className="w-full py-4 text-sm font-black text-white bg-rose-600 hover:bg-rose-700 rounded-2xl shadow-xl shadow-rose-600/20 transition-all"
                            >
                                Disconnect Store
                            </button>
                            <button
                                onClick={() => setIsDisconnectOpen(false)}
                                className="w-full py-4 text-sm font-bold text-zinc-400 hover:text-zinc-900"
                            >
                                Keep Connection
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
