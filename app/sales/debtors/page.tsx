"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, PieChart, List, Download, Filter, Search } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";

export default function DebtorsPage() {
    const router = useRouter();
    const [transactions, setTransactions] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [viewMode, setViewMode] = useState<'list' | 'pie'>('list');

    useEffect(() => {
        fetchTransactions();
    }, []);

    const fetchTransactions = async () => {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) return;

        const { data } = await supabase
            .from('transactions')
            .select('*')
            .eq('user_id', session.user.id)
            .eq('type', 'income')
            .order('date', { ascending: false });

        if (data) setTransactions(data);
        setIsLoading(false);
    };

    // Calculate Debtors
    const debtors = transactions.reduce((acc, t) => {
        const name = t.description || 'Unknown';
        if (!acc[name]) {
            acc[name] = {
                name,
                amount: 0,
                count: 0,
                lastDate: t.date
            };
        }
        acc[name].amount += t.amount;
        acc[name].count += 1;
        if (new Date(t.date) > new Date(acc[name].lastDate)) {
            acc[name].lastDate = t.date;
        }
        return acc;
    }, {} as Record<string, any>);

    interface Debtor {
        name: string;
        amount: number;
        count: number;
        lastDate: string;
    }

    const sortedDebtors = Object.values(debtors).sort((a: any, b: any) => b.amount - a.amount) as Debtor[];
    const maxAmount = sortedDebtors[0]?.amount || 1;

    return (
        <div className="min-h-screen pb-20 space-y-8">
            {/* Header */}
            <div className="flex flex-col gap-4">
                <div className="flex items-center gap-4">
                    <button onClick={() => router.back()} className="p-2 hover:bg-zinc-100 rounded-full transition-colors">
                        <ArrowLeft size={20} className="text-zinc-500" />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-zinc-900">Top Debtors</h1>
                        <p className="text-sm text-zinc-500">Analysis of customer payments and outstanding revenue.</p>
                    </div>
                </div>
            </div>

            {/* Main Card */}
            <div className="bg-white border border-zinc-200 rounded-xl shadow-sm overflow-hidden min-h-[500px] flex flex-col">
                {/* Visual Header */}
                <div className="p-6 border-b border-zinc-100 flex justify-between items-center bg-zinc-50/50">
                    <div className="flex gap-2 bg-white border border-zinc-200 p-1 rounded-lg shadow-sm">
                        <button
                            onClick={() => setViewMode('list')}
                            className={cn(
                                "px-4 py-1.5 rounded-md text-sm font-medium flex items-center gap-2 transition-all",
                                viewMode === 'list' ? "bg-zinc-900 text-white shadow-sm" : "text-zinc-500 hover:text-zinc-900"
                            )}
                        >
                            <List size={14} /> List
                        </button>
                        <button
                            onClick={() => setViewMode('pie')}
                            className={cn(
                                "px-4 py-1.5 rounded-md text-sm font-medium flex items-center gap-2 transition-all",
                                viewMode === 'pie' ? "bg-zinc-900 text-white shadow-sm" : "text-zinc-500 hover:text-zinc-900"
                            )}
                        >
                            <PieChart size={14} /> Pie
                        </button>
                    </div>

                    <div className="flex gap-2">
                        <div className="relative">
                            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                            <input type="text" placeholder="Search..." className="h-9 pl-9 pr-4 bg-white border border-zinc-200 rounded-lg text-sm outline-none focus:ring-2 ring-black/5 w-64" />
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="p-6 flex-1">
                    {viewMode === 'list' ? (
                        <div className="space-y-4">
                            {sortedDebtors.length > 0 ? sortedDebtors.map((debtor: any, i) => (
                                <div key={i} className="group p-4 bg-white border border-zinc-100 rounded-xl hover:border-zinc-300 hover:shadow-md transition-all cursor-pointer">
                                    <div className="flex justify-between items-end mb-3">
                                        <div>
                                            <h3 className="font-bold text-lg text-zinc-900">{debtor.name}</h3>
                                            <p className="text-xs text-zinc-500 mt-1">{debtor.count} transactions · Last: {new Date(debtor.lastDate).toLocaleDateString()}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-bold text-xl tabular-nums">${debtor.amount.toLocaleString()}</p>
                                        </div>
                                    </div>

                                    {/* Progress Bar */}
                                    <div className="w-full bg-zinc-100 h-2 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-zinc-900 rounded-full transition-all duration-700 ease-out"
                                            style={{ width: `${(debtor.amount / maxAmount) * 100}%` }}
                                        />
                                    </div>
                                </div>
                            )) : (
                                <div className="text-center py-20 text-zinc-400">
                                    <p>No transactions found.</p>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="h-[400px] flex items-center justify-center text-zinc-400">
                            Pie Chart View Coming Soon
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
