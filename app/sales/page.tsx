"use client";

import { GlassCard } from "@/components/ui/glass-card";
import { GlassButton } from "@/components/ui/glass-button";
import { useState, useEffect } from "react";
import { Plus, Filter, Download, ArrowUpRight, Search, Trash2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { ImportModal } from "@/components/layout/import-modal";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";
import { cn, exportToCSV, getCategoryIcon } from "@/lib/utils";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useRouter } from "next/navigation";

export default function SalesPage() {
    const [transactions, setTransactions] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isImportOpen, setIsImportOpen] = useState(false);
    const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' } | null>(null);
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    // --- SELECTION & DELETION STATE ---
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [deleteConfirmation, setDeleteConfirmation] = useState<{ isOpen: boolean, count: number }>({ isOpen: false, count: 0 });
    const [isDeleting, setIsDeleting] = useState(false);

    const router = useRouter();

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

    // --- BULK ACTION HANDLERS ---
    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            setSelectedIds(transactions.map(t => t.id));
        } else {
            setSelectedIds([]);
        }
    };

    const handleSelectRow = (id: number) => {
        setSelectedIds(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    const promptDelete = () => {
        if (selectedIds.length === 0) return;
        setDeleteConfirmation({ isOpen: true, count: selectedIds.length });
    };

    const promptSingleDelete = (id: number) => {
        setSelectedIds([id]);
        setDeleteConfirmation({ isOpen: true, count: 1 });
    };

    const executeDelete = async () => {
        setIsDeleting(true);
        try {
            const { error } = await supabase
                .from('transactions')
                .delete()
                .in('id', selectedIds);

            if (error) throw error;

            // Update UI state
            setTransactions(prev => prev.filter(t => !selectedIds.includes(t.id)));
            setSelectedIds([]);
            setDeleteConfirmation({ isOpen: false, count: 0 });
        } catch (err) {
            console.error('Failed to delete transactions:', err);
            alert('Failed to delete transactions. Please try again.');
        } finally {
            setIsDeleting(false);
        }
    };

    const handleSort = (key: string, direction: 'asc' | 'desc') => {
        setSortConfig({ key, direction });
        setIsFilterOpen(false);
    };

    useEffect(() => {
        fetchTransactions();

        const subscription = supabase
            .channel('sales_channel')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'transactions' }, () => {
                fetchTransactions();
            })
            .subscribe();

        return () => {
            supabase.removeChannel(subscription);
        };
    }, []);

    // --- DATA PROCESSING FOR CHARTS ---
    const incomeByMonth = transactions.reduce((acc, t) => {
        const date = new Date(t.date);
        const month = date.toLocaleString('default', { month: 'short' });
        if (!acc[month]) acc[month] = 0;
        acc[month] += t.amount;
        return acc;
    }, {} as Record<string, number>);

    const chartData = [
        ...Object.entries(incomeByMonth).map(([name, amount]) => ({ name, amount: Number(amount) }))
    ].slice(0, 6);

    const incomeByCustomer = transactions.reduce((acc, t) => {
        const name = t.description || 'Unknown';
        if (!acc[name]) acc[name] = 0;
        acc[name] += t.amount;
        return acc;
    }, {} as Record<string, number>);

    const topCustomers = Object.entries(incomeByCustomer)
        .map(([name, amount]) => ({ name, amount: Number(amount) }))
        .sort((a, b) => b.amount - a.amount)
        .slice(0, 5);

    const totalSales = transactions.reduce((sum, t) => sum + t.amount, 0);

    return (
        <div className="space-y-8 pb-20">
            {/* Header */}
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Sales Overview</h1>
                    <p className="text-sm text-muted-foreground mt-1">Manage your cash flow and outstanding invoices.</p>
                </div>
                <div className="flex gap-2">
                    {selectedIds.length > 0 ? (
                        <button
                            onClick={promptDelete}
                            className="bg-rose-600 hover:bg-rose-700 text-white h-10 px-4 rounded-lg text-sm font-medium flex items-center gap-2 shadow-sm transition-colors animate-in fade-in zoom-in-95 duration-200"
                        >
                            <Trash2 size={16} /> Delete ({selectedIds.length})
                        </button>
                    ) : (
                        <button
                            onClick={() => router.push('/sales/new')}
                            className="bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200 h-10 px-4 rounded-lg text-sm font-medium flex items-center gap-2 shadow-sm transition-colors"
                        >
                            <Plus size={16} /> New Invoice
                        </button>
                    )}

                    <button className="h-10 w-10 flex items-center justify-center border border-zinc-200 dark:border-zinc-800 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors text-muted-foreground">
                        <Filter size={16} />
                    </button>
                    <button className="h-10 w-10 flex items-center justify-center border border-zinc-200 dark:border-zinc-800 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors text-muted-foreground" onClick={() => exportToCSV(transactions, 'sales')}>
                        <Download size={16} />
                    </button>
                </div>
            </div>

            <ImportModal isOpen={isImportOpen} onClose={() => setIsImportOpen(false)} />

            {/* Delete Confirmation Modal */}
            <ConfirmationModal
                isOpen={deleteConfirmation.isOpen}
                onClose={() => setDeleteConfirmation({ isOpen: false, count: 0 })}
                onConfirm={executeDelete}
                title={deleteConfirmation.count > 1 ? "Delete Transactions?" : "Delete Transaction?"}
                description={deleteConfirmation.count > 1
                    ? `Are you sure you want to delete these ${deleteConfirmation.count} transactions? This action cannot be undone.`
                    : "Are you sure you want to delete this transaction? This action cannot be undone."}
                confirmText={isDeleting ? "Deleting..." : "Delete Permanently"}
                variant="danger"
                isLoading={isDeleting}
            />

            {/* Status Cards - High Hierarchy */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {/* Overdue - Critical */}
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm p-5 border-l-4 border-l-rose-500 relative overflow-hidden group hover:shadow-md transition-all">
                    <div className="flex justify-between items-start mb-2">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">Overdue</h3>
                        <span className="bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400 text-[10px] font-bold px-2 py-0.5 rounded-full">ACTION REQUIRED</span>
                    </div>
                    <div className="space-y-1">
                        <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 tabular-nums">
                            $0.00
                        </p>
                        <p className="text-xs text-muted-foreground">0 invoices</p>
                    </div>
                </div>

                {/* Awaiting Payment - Warning */}
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm p-5 border-l-4 border-l-amber-500 hover:shadow-md transition-all">
                    <div className="flex justify-between items-start mb-2">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-500">Awaiting Payment</h3>
                    </div>
                    <div className="space-y-1">
                        <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 tabular-nums">
                            $0.00
                        </p>
                        <p className="text-xs text-muted-foreground">0 invoices</p>
                    </div>
                </div>

                {/* Awaiting Approval - Neutral */}
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm p-5 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Awaiting Approval</h3>
                    </div>
                    <div className="space-y-1">
                        <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 tabular-nums">$0.00</p>
                        <p className="text-xs text-muted-foreground">0 invoices</p>
                    </div>
                </div>

                {/* Draft - Neutral */}
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm p-5 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Draft</h3>
                    </div>
                    <div className="space-y-1">
                        <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 tabular-nums">$0.00</p>
                        <p className="text-xs text-muted-foreground">No drafts</p>
                    </div>
                </div>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                {/* Money Coming In - Chart */}
                <div className="lg:col-span-7 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm p-6 flex flex-col h-[400px]">
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <h3 className="font-bold text-lg text-zinc-900 dark:text-zinc-50">Money coming in</h3>
                            <p className="text-xs text-muted-foreground mt-1">Income activity over time</p>
                        </div>
                        <div className="text-right">
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">Total Income</p>
                            <p className="font-bold text-2xl text-zinc-900 dark:text-zinc-50 tabular-nums">
                                ${totalSales.toLocaleString()}
                            </p>
                        </div>
                    </div>
                    <div className="flex-1 w-full min-h-0 relative">
                        {totalSales > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData} margin={{ top: 10, right: 0, left: -24, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4e4e7" opacity={0.4} />
                                    <XAxis
                                        dataKey="name"
                                        axisLine={false}
                                        tickLine={false}
                                        fontSize={11}
                                        stroke="#a1a1aa"
                                        tickMargin={12}
                                        fontFamily="inherit"
                                    />
                                    <YAxis
                                        axisLine={false}
                                        tickLine={false}
                                        fontSize={11}
                                        stroke="#a1a1aa"
                                        tickFormatter={(value) => `$${value / 1000}k`}
                                        fontFamily="inherit"
                                    />
                                    <Tooltip
                                        cursor={{ fill: '#f4f4f5', opacity: 0.4 }}
                                        contentStyle={{
                                            borderRadius: '8px',
                                            border: '1px solid #e4e4e7',
                                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
                                            padding: '8px 12px',
                                            fontSize: '12px',
                                            color: '#18181b'
                                        }}
                                        formatter={(value: any) => [`$${Number(value).toLocaleString()}`, 'Income']}
                                    />
                                    <Bar
                                        dataKey="amount"
                                        fill="#18181b"
                                        radius={[4, 4, 0, 0]}
                                        barSize={32}
                                        className="fill-zinc-900 dark:fill-zinc-50"
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground">
                                <div className="p-4 bg-zinc-50 dark:bg-zinc-800 rounded-full mb-3">
                                    <ArrowUpRight size={24} className="opacity-50" />
                                </div>
                                <p className="text-sm font-medium">No income activity yet</p>
                                <p className="text-xs opacity-60 mt-1">Create an invoice to start tracking revenue</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Customers Owing */}
                <div className="lg:col-span-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm p-6 flex flex-col h-[400px]">
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <h3 className="font-bold text-lg text-zinc-900 dark:text-zinc-50">Top Debtors</h3>
                            <p className="text-xs text-muted-foreground mt-1">Customers owing the most</p>
                        </div>
                        <div className="flex bg-zinc-100 dark:bg-zinc-800 p-0.5 rounded-lg">
                            <button className="px-3 py-1 bg-white dark:bg-zinc-700 shadow-sm rounded-md text-xs font-medium text-zinc-900 dark:text-zinc-50">List</button>
                            <button className="px-3 py-1 text-muted-foreground text-xs font-medium hover:text-foreground transition-colors">Pie</button>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto pr-2 space-y-1 custom-scrollbar">
                        {topCustomers.length > 0 ? (
                            topCustomers.map((customer, i) => (
                                <div key={i} className="group relative p-3 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors cursor-pointer border border-transparent hover:border-zinc-200 dark:hover:border-zinc-800">
                                    <div className="flex justify-between items-center relative z-10 mb-1">
                                        <span className="font-medium text-sm text-zinc-900 dark:text-zinc-50 truncate max-w-[140px]">{customer.name}</span>
                                        <span className="font-bold text-sm tabular-nums">${customer.amount.toLocaleString()}</span>
                                    </div>
                                    <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-zinc-900 dark:bg-zinc-50 rounded-full transition-all duration-500"
                                            style={{ width: `${(customer.amount / (topCustomers[0]?.amount || 1)) * 100}%` }}
                                        />
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-muted-foreground text-center p-4">
                                <p className="font-medium text-zinc-900 dark:text-zinc-50">Everyone is paid up!</p>
                                <p className="text-xs opacity-60 mt-1">Great job collecting payments.</p>
                            </div>
                        )}
                    </div>

                    <div className="mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800 flex justify-between items-center">
                        <span className="text-xs text-muted-foreground">Recent Quotes</span>
                        <button onClick={() => router.push('/sales/debtors')} className="text-xs font-medium text-zinc-900 dark:text-zinc-50 hover:underline">See all activity</button>
                    </div>
                </div>

            </div>

            {/* Recent Invoices Table */}
            <div className="mt-8">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-lg">Recent Invoices</h3>
                    <div className="flex gap-2">
                        <div className="relative">
                            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                            <input
                                type="text"
                                placeholder="Search invoices..."
                                className="h-9 pl-9 pr-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm outline-none focus:ring-2 ring-black/5"
                            />
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-zinc-50/50 dark:bg-zinc-800/50 border-b border-zinc-200 dark:border-zinc-800">
                                <tr>
                                    <th className="px-6 py-4 w-10">
                                        <input
                                            type="checkbox"
                                            className="rounded border-zinc-300 dark:border-zinc-700 checked:bg-zinc-900 checked:border-zinc-900 focus:ring-0 cursor-pointer"
                                            onChange={handleSelectAll}
                                            checked={transactions.length > 0 && selectedIds.length === transactions.length}
                                        />
                                    </th>
                                    <th className="px-6 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Invoice</th>
                                    <th className="px-6 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Client</th>
                                    <th className="px-6 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Date</th>
                                    <th className="px-6 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Amount</th>
                                    <th className="px-6 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-3"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                                {transactions.length > 0 ? transactions.map((t, i) => (
                                    <tr key={t.id} className={cn("group hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors", selectedIds.includes(t.id) && "bg-zinc-50/80 dark:bg-zinc-800/80")}>
                                        <td className="px-6 py-4">
                                            <input
                                                type="checkbox"
                                                className="rounded border-zinc-300 dark:border-zinc-700 checked:bg-zinc-900 checked:border-zinc-900 focus:ring-0 cursor-pointer"
                                                checked={selectedIds.includes(t.id)}
                                                onChange={() => handleSelectRow(t.id)}
                                            />
                                        </td>
                                        <td className="px-6 py-4 font-medium text-zinc-900 dark:text-zinc-50 tabular-nums">INV-{t.id}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <div className="w-6 h-6 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-[10px] font-bold">
                                                    {t.description.charAt(0)}
                                                </div>
                                                <span className="text-zinc-700 dark:text-zinc-300 font-medium">{t.description}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-muted-foreground text-xs">{new Date(t.date).toLocaleDateString()}</td>
                                        <td className="px-6 py-4 font-bold text-zinc-900 dark:text-zinc-50 tabular-nums">${t.amount.toLocaleString()}</td>
                                        <td className="px-6 py-4">
                                            <span className={cn(
                                                "px-2.5 py-1 rounded-full text-[10px] font-bold border bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-900/30"
                                            )}>
                                                PAID
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button
                                                onClick={() => promptSingleDelete(t.id)}
                                                className="p-2 text-muted-foreground hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded opacity-0 group-hover:opacity-100 transition-all"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground">
                                            <p className="text-sm">No recent invoices found</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
