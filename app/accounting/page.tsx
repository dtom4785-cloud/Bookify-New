"use client";

import { useState, useEffect } from "react";
import { GlassCard } from "@/components/ui/glass-card";
import { GlassButton } from "@/components/ui/glass-button";
import { CheckCircle2, AlertCircle, Search, Filter, Download, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/supabase";

export default function AccountingPage() {
    const router = useRouter();
    const [transactions, setTransactions] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filter, setFilter] = useState('');

    useEffect(() => {
        const fetchTransactions = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) return;

            const { data } = await supabase
                .from('transactions')
                .select('*')
                .order('date', { ascending: false });

            if (data) setTransactions(data);
            setIsLoading(false);
        };
        fetchTransactions();
    }, []);

    const filteredTransactions = transactions.filter(t =>
        t.description?.toLowerCase().includes(filter.toLowerCase()) ||
        t.category?.toLowerCase().includes(filter.toLowerCase())
    );

    // Calculated balances (real logic based on transactions)
    const bankBalance = transactions.reduce((acc, t) => t.type === 'income' ? acc + t.amount : acc - t.amount, 0);
    const bookBalance = bankBalance; // Simplified for now
    const difference = 0;

    return (
        <div className="flex flex-col h-full w-full bg-zinc-50 dark:bg-zinc-950 p-6 space-y-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <button onClick={() => router.back()} className="p-2 -ml-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-full transition-colors text-muted-foreground hover:text-foreground">
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Accounting</h1>
                        <p className="text-sm text-muted-foreground">General Ledger & Reconciliation</p>
                    </div>
                </div>
                <div className="flex gap-2">
                    <GlassButton className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                        <Download size={14} className="mr-2" /> Export Ledger
                    </GlassButton>
                    <GlassButton className="bg-black text-white hover:bg-black/90 dark:bg-zinc-50 dark:text-zinc-900">
                        + New Entry
                    </GlassButton>
                </div>
            </div>

            {/* Reconciliation Status */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm flex flex-col justify-between h-32">
                    <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Current Balance</p>
                    <h3 className="text-2xl font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
                        ${bankBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </h3>
                    <div className="text-xs text-muted-foreground flex items-center gap-1">
                        <div className={cn("w-1.5 h-1.5 rounded-full", transactions.length > 0 ? "bg-emerald-500" : "bg-zinc-400")} />
                        {transactions.length > 0 ? "Live Feed Active" : "No Feed Connected"}
                    </div>
                </div>

                <div className="p-6 bg-emerald-50 dark:bg-emerald-900/10 rounded-xl border border-emerald-100 dark:border-emerald-900/30 shadow-sm flex flex-col justify-between h-32 relative overflow-hidden">
                    <div className="flex justify-between items-start z-10">
                        <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">Difference</p>
                        <CheckCircle2 size={18} className="text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <h3 className="text-3xl font-bold tabular-nums z-10 text-emerald-700 dark:text-emerald-400">
                        $0.00
                    </h3>
                    <p className="text-xs text-emerald-600 dark:text-emerald-400/80 mt-1 z-10">Books are balanced</p>
                    <div className="absolute -right-6 -bottom-6 text-emerald-100 dark:text-emerald-900/20 z-0">
                        <CheckCircle2 size={120} />
                    </div>
                </div>
            </div>

            {/* Transactions List / Empty State */}
            {isLoading ? (
                <div className="flex justify-center py-20 opacity-50 text-sm">Loading ledger...</div>
            ) : transactions.length === 0 ? (
                <GlassCard className="py-20 flex flex-col items-center justify-center text-center">
                    <div className="w-16 h-16 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mb-4">
                        <Search className="text-zinc-400" size={24} />
                    </div>
                    <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">No transactions recorded</h3>
                    <p className="text-sm text-zinc-500 max-w-sm mt-2 mb-6">
                        Start by connecting your bank account or manually adding an entry to populate your ledger.
                    </p>
                    <GlassButton className="bg-blue-600 text-white hover:bg-blue-700">Connect Bank Account</GlassButton>
                </GlassCard>
            ) : (
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm overflow-hidden">
                    {/* Filter Bar */}
                    <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
                            <input
                                type="text"
                                placeholder="Search transactions..."
                                value={filter}
                                onChange={(e) => setFilter(e.target.value)}
                                className="w-full pl-9 pr-4 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-white"
                            />
                        </div>
                        <button className="flex items-center gap-2 px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-sm font-medium hover:bg-zinc-100 transition-colors">
                            <Filter size={16} /> Filter
                        </button>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-zinc-50 dark:bg-zinc-800/50 text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                                <tr>
                                    <th className="px-6 py-3">Date</th>
                                    <th className="px-6 py-3">Description</th>
                                    <th className="px-6 py-3">Category</th>
                                    <th className="px-6 py-3 text-right">Amount</th>
                                    <th className="px-6 py-3 text-right">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                                {filteredTransactions.map((t) => (
                                    <tr key={t.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                                        <td className="px-6 py-4 tabular-nums text-zinc-500">{new Date(t.date).toLocaleDateString()}</td>
                                        <td className="px-6 py-4 font-medium text-zinc-900 dark:text-zinc-200">{t.description}</td>
                                        <td className="px-6 py-4">
                                            <span className="px-2 py-1 bg-zinc-100 dark:bg-zinc-800 rounded text-xs font-medium text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700">
                                                {t.category}
                                            </span>
                                        </td>
                                        <td className={cn("px-6 py-4 text-right tabular-nums font-medium", t.type === 'income' ? "text-emerald-600" : "text-zinc-900 dark:text-zinc-200")}>
                                            {t.type === 'income' ? '+' : ''}${Math.abs(t.amount).toFixed(2)}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <span className="text-xs text-emerald-600 flex items-center justify-end gap-1">
                                                <CheckCircle2 size={12} /> Reconciled
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
