"use client";

import { GlassCard } from "@/components/ui/glass-card";
import { Search, Filter, Download, ArrowUpRight, ArrowDownLeft } from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { formatCurrency, getCategoryIcon, exportToCSV } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface Transaction {
    id: number;
    created_at: string;
    description: string;
    amount: number;
    type: 'income' | 'expense';
    category: string;
    date: string;
    status?: string;
}

export default function TransactionsPage() {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        const fetchTransactions = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) return;

            const { data } = await supabase
                .from('transactions')
                .select('*')
                .eq('user_id', session.user.id)
                .order('date', { ascending: false });

            if (data) setTransactions(data);
            setIsLoading(false);
        };

        fetchTransactions();

        // Realtime subscription
        const subscription = supabase
            .channel('transactions_page_realtime')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'transactions' }, () => {
                fetchTransactions();
            })
            .subscribe();

        return () => {
            supabase.removeChannel(subscription);
        };
    }, []);

    const filteredTransactions = transactions.filter(t =>
        t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.amount.toString().includes(searchQuery)
    );

    return (
        <div className="space-y-6 pb-20">
            <div>
                <h1 className="text-2xl font-bold">All Transactions</h1>
                <p className="text-muted-foreground">Full history of your income and expenses.</p>
            </div>

            <GlassCard className="min-h-[600px] p-0 overflow-hidden">
                <div className="p-4 border-b border-black/5 dark:border-white/5 flex flex-col sm:flex-row gap-4 justify-between items-center">
                    <div className="relative flex-1 w-full max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <input
                            placeholder="Search transactions..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-black/5 dark:bg-white/5 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-black/10 dark:focus:ring-white/10"
                        />
                    </div>
                    <div className="flex gap-2 w-full sm:w-auto">
                        <button className="px-4 py-2 bg-black/5 dark:bg-white/5 rounded-xl text-sm font-medium hover:bg-black/10 dark:hover:bg-white/10 transition-colors flex items-center gap-2">
                            <Filter size={14} /> Filter
                        </button>
                        <button
                            onClick={() => exportToCSV(transactions, 'all_transactions')}
                            className="px-4 py-2 bg-black/5 dark:bg-white/5 rounded-xl text-sm font-medium hover:bg-black/10 dark:hover:bg-white/10 transition-colors flex items-center justify-center gap-2"
                        >
                            <Download size={14} /> Export
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-black/[0.02] dark:bg-white/[0.02] border-b border-black/5 dark:border-white/5 text-xs text-muted-foreground font-medium">
                            <tr>
                                <th className="p-4">Date</th>
                                <th className="p-4">Description</th>
                                <th className="p-4">Category</th>
                                <th className="p-4">Status</th>
                                <th className="p-4 text-right">Amount</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-black/5 dark:divide-white/5">
                            {isLoading ? (
                                Array.from({ length: 5 }).map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td className="p-4"><div className="h-4 w-24 bg-black/5 dark:bg-white/5 rounded"></div></td>
                                        <td className="p-4"><div className="h-4 w-48 bg-black/5 dark:bg-white/5 rounded"></div></td>
                                        <td className="p-4"><div className="h-4 w-20 bg-black/5 dark:bg-white/5 rounded"></div></td>
                                        <td className="p-4"><div className="h-4 w-16 bg-black/5 dark:bg-white/5 rounded"></div></td>
                                        <td className="p-4"><div className="h-4 w-16 bg-black/5 dark:bg-white/5 rounded ml-auto"></div></td>
                                    </tr>
                                ))
                            ) : filteredTransactions.length > 0 ? (
                                filteredTransactions.map((t) => (
                                    <tr key={t.id} className="group hover:bg-black/[0.01] dark:hover:bg-white/[0.01]">
                                        <td className="p-4 text-muted-foreground tabular-nums">
                                            {new Date(t.date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                                        </td>
                                        <td className="p-4 font-medium text-foreground">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-500 border border-zinc-200 dark:border-zinc-700">
                                                    {t.type === 'income' ? <ArrowDownLeft size={16} className="text-emerald-500" /> : getCategoryIcon(t.category)}
                                                </div>
                                                {t.description}
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <span className={cn(
                                                "px-2 py-1 rounded-md text-xs border font-medium",
                                                t.type === 'income'
                                                    ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-900/30"
                                                    : "bg-zinc-100 text-zinc-600 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700"
                                            )}>
                                                {t.category || (t.type === 'income' ? 'Income' : 'General')}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <span className="px-2 py-1 rounded-full bg-green-100 text-green-700 text-[10px] font-bold uppercase tracking-wide dark:bg-green-900/30 dark:text-green-400">
                                                Completed
                                            </span>
                                        </td>
                                        <td className={cn(
                                            "p-4 text-right font-bold tabular-nums",
                                            t.type === 'income' ? "text-emerald-600 dark:text-emerald-400" : "text-foreground"
                                        )}>
                                            {t.type === 'income' ? '+' : ''}{formatCurrency(t.amount || 0)}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} className="p-12 text-center text-muted-foreground">
                                        No transactions found matching your criteria.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </GlassCard>
        </div>
    );
}
