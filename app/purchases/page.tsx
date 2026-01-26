"use client";

import { GlassCard } from "@/components/ui/glass-card";
import { GlassButton } from "@/components/ui/glass-button";
import { useState, useEffect } from "react";
import { Plus, Filter, Download, ArrowUpRight, Search, Trash2, Sparkles } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { ImportModal } from "@/components/layout/import-modal";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";
import { cn, exportToCSV, getCategoryIcon } from "@/lib/utils";

export default function PurchasesPage() {
    const [transactions, setTransactions] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isImportOpen, setIsImportOpen] = useState(false);
    const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' } | null>(null);
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
    const [showAutoCatPopup, setShowAutoCatPopup] = useState(false);
    const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean, ids: number[] }>({ isOpen: false, ids: [] });
    const [isDeleting, setIsDeleting] = useState(false);

    const handleSelectAll = () => {
        if (selectedIds.size === filteredTransactions.length) {
            setSelectedIds(new Set());
        } else {
            setSelectedIds(new Set(filteredTransactions.map(t => t.id)));
        }
    };

    const [categorizingProgress, setCategorizingProgress] = useState(0);

    const handleAutoCategorize = async () => {
        if (filteredTransactions.length === 0) {
            alert('No transactions to categorize');
            return;
        }

        if (!confirm(`Categorize ${filteredTransactions.length} transactions with AI? This may take a moment.`)) {
            return;
        }

        setShowAutoCatPopup(true);
        setCategorizingProgress(0);

        try {
            let successCount = 0;
            const total = filteredTransactions.length;

            // Process in batches to avoid UI freeze
            for (let i = 0; i < filteredTransactions.length; i++) {
                const transaction = filteredTransactions[i];

                try {
                    // Update progress
                    setCategorizingProgress(Math.round(((i + 1) / total) * 100));

                    const res = await fetch('/api/categorize', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            description: transaction.description,
                            amount: transaction.amount
                        })
                    });

                    let category = 'Other';
                    if (res.ok) {
                        const data = await res.json();
                        category = data.category;
                    }

                    // Fallback logic if API fails or returns 'Other'
                    if (!category || category === 'Other' || category === 'Uncategorized') {
                        const d = transaction.description.toLowerCase();
                        if (d.includes('software') || d.includes('subscription') || d.includes('aws') || d.includes('vercel')) category = 'Software';
                        else if (d.includes('travel') || d.includes('uber') || d.includes('hotel') || d.includes('flight')) category = 'Travel';
                        else if (d.includes('meal') || d.includes('restaurant') || d.includes('coffee') || d.includes('food')) category = 'Meals';
                        else if (d.includes('marketing') || d.includes('ads') || d.includes('facebook') || d.includes('google')) category = 'Advertising';
                        else if (d.includes('office') || d.includes('amazon') || d.includes('supplies')) category = 'Office Supplies';
                        else category = 'General Expense'; // Better than "Other"
                    }

                    // Update in database
                    const { error } = await supabase
                        .from('transactions')
                        .update({ category })
                        .eq('id', transaction.id);

                    if (!error) {
                        successCount++;
                    }

                    // Small delay to prevent rate limiting
                    await new Promise(resolve => setTimeout(resolve, 100));
                } catch (err) {
                    console.error(`Error processing ${transaction.description}:`, err);
                }
            }

            // Select all after categorizing
            setSelectedIds(new Set(filteredTransactions.map(t => t.id)));

            // Refresh transactions
            await fetchTransactions();

            alert(`Successfully categorized ${successCount} of ${total} transactions!`);
        } catch (error) {
            console.error('Auto-categorize error:', error);
            alert('Failed to categorize transactions. Check console for details.');
        } finally {
            setShowAutoCatPopup(false);
            setCategorizingProgress(0);
        }
    };

    const handleDeleteSelected = () => {
        if (selectedIds.size === 0) return;
        setDeleteModal({
            isOpen: true,
            ids: Array.from(selectedIds)
        });
    };

    const toggleSelection = (id: number) => {
        const newSet = new Set(selectedIds);
        if (newSet.has(id)) newSet.delete(id);
        else newSet.add(id);
        setSelectedIds(newSet);
    };

    const fetchTransactions = async () => {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) return;

        const { data } = await supabase
            .from('transactions')
            .select('*')
            .eq('user_id', session.user.id)
            .eq('type', 'expense')
            .order('date', { ascending: false });

        if (data) setTransactions(data);
        setIsLoading(false);
    };

    const handleDelete = (id: number) => {
        setDeleteModal({
            isOpen: true,
            ids: [id]
        });
    };

    const confirmDelete = async () => {
        if (deleteModal.ids.length === 0) return;
        setIsDeleting(true);

        try {
            // Get current session
            const { data: { session } } = await supabase.auth.getSession();

            if (!session) {
                alert('You must be logged in to delete transactions.');
                setIsDeleting(false);
                return;
            }

            const response = await fetch('/api/transactions/delete', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session.access_token}`
                },
                body: JSON.stringify({ ids: deleteModal.ids })
            });

            const result = await response.json();

            if (!response.ok || result.error) {
                console.error('Delete error:', result);
                alert(`Failed to delete: ${result.error || 'Unknown error'}`);
            } else {
                // Success
                const deletedSet = new Set(deleteModal.ids);
                setTransactions(prev => prev.filter(t => !deletedSet.has(t.id)));
                setSelectedIds(prev => {
                    const next = new Set(prev);
                    deleteModal.ids.forEach(id => next.delete(id));
                    return next;
                });

                // Verify with fetch
                await fetchTransactions();
            }
        } catch (err) {
            console.error('Delete exception:', err);
            alert('An unexpected error occurred while deleting.');
        } finally {
            setIsDeleting(false);
            setDeleteModal({ isOpen: false, ids: [] });
        }
    };

    const handleSort = (key: string, direction: 'asc' | 'desc') => {
        setSortConfig({ key, direction });
        setIsFilterOpen(false);
    };

    useEffect(() => {
        fetchTransactions();
        const subscription = supabase
            .channel('purchases_channel')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'transactions' }, () => {
                fetchTransactions();
            })
            .subscribe();

        return () => {
            supabase.removeChannel(subscription);
        };
    }, []);

    const filteredTransactions = [...transactions].filter(t =>
        t.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.amount?.toString().includes(searchQuery)
    ).sort((a, b) => {
        if (!sortConfig) return 0;
        const { key, direction } = sortConfig;
        if (key === 'amount') {
            return direction === 'asc' ? a.amount - b.amount : b.amount - a.amount;
        }
        if (key === 'category') {
            return direction === 'asc' ? a.category.localeCompare(b.category) : b.category.localeCompare(a.category);
        }
        return 0;
    });

    const totalSpent = transactions.reduce((sum, t) => sum + t.amount, 0);
    const avgTransaction = transactions.length ? Math.round(totalSpent / transactions.length) : 0;
    const pendingCount = transactions.filter(t => t.status === 'pending').length;
    const flaggedCount = transactions.filter(t => t.flagged === true).length;

    return (
        <div className="space-y-8 pb-20">
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Expenses</h1>
                    <p className="text-sm text-muted-foreground mt-1">Manage and categorize your business expenses</p>
                </div>
                <div className="flex gap-2">
                    {selectedIds.size > 0 && (
                        <GlassButton onClick={handleDeleteSelected} className="bg-white text-rose-600 hover:bg-rose-50 border border-rose-200">
                            <Trash2 size={16} className="mr-2" /> Delete ({selectedIds.size})
                        </GlassButton>
                    )}
                    <GlassButton onClick={handleAutoCategorize} className="bg-indigo-600 text-white hover:bg-indigo-700 border-none shadow-sm">
                        <Sparkles size={16} className="mr-2" /> Auto Categorize
                    </GlassButton>
                    <GlassButton onClick={() => setIsImportOpen(true)} className="bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 border-none">
                        <Plus size={16} className="mr-2" /> New Expense
                    </GlassButton>
                </div>
            </div>

            {/* Categorizing Popup */}
            {showAutoCatPopup && (
                <div className="fixed top-24 left-1/2 -translate-x-1/2 bg-zinc-900/90 backdrop-blur-md text-white px-6 py-3 rounded-full shadow-2xl z-50 flex items-center gap-3 animate-in slide-in-from-top-4 fade-in duration-300">
                    <Sparkles size={18} className="animate-pulse text-indigo-400" />
                    <span className="font-medium text-sm">Categorizing purchases with AI...</span>
                </div>
            )}

            <ImportModal isOpen={isImportOpen} onClose={() => setIsImportOpen(false)} />

            <ConfirmationModal
                isOpen={deleteModal.isOpen}
                onClose={() => setDeleteModal({ isOpen: false, ids: [] })}
                onConfirm={confirmDelete}
                title="Delete Transactions"
                description={`Are you sure you want to delete ${deleteModal.ids.length} transaction(s)? This action cannot be undone.`}
                confirmText={isDeleting ? "Deleting..." : "Delete Permanently"}
                isLoading={isDeleting}
                variant="danger"
            />

            {/* Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm">
                    <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Total Spent</p>
                    <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-50 tabular-nums tracking-tight">
                        ${totalSpent.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                </div>
                <div className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm">
                    <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Avg. Transaction</p>
                    <p className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50 tabular-nums tracking-tight">
                        ${avgTransaction.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                </div>
                <div className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm">
                    <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">This Month</p>
                    <p className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50 tabular-nums">
                        {transactions.filter(t => new Date(t.date).getMonth() === new Date().getMonth()).length}
                    </p>
                </div>
                <div className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-16 h-16 bg-amber-50 dark:bg-amber-900/10 rounded-full blur-2xl -mr-8 -mt-8" />
                    <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Uncategorized</p>
                    <div className="flex items-center gap-2">
                        <p className="text-2xl font-bold text-amber-600 dark:text-amber-500 tabular-nums">
                            {transactions.filter(t => !t.category || t.category === 'Other').length}
                        </p>
                        {transactions.filter(t => !t.category || t.category === 'Other').length > 0 && (
                            <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                        )}
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm overflow-hidden">
                <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex flex-col md:flex-row gap-4 items-center justify-between bg-zinc-50/50 dark:bg-zinc-900/50">

                    {/* Left Toolbar: Select All + Search */}
                    <div className="flex items-center gap-2 w-full md:w-auto">
                        <GlassButton
                            onClick={handleSelectAll}
                            className="bg-white text-zinc-900 hover:bg-zinc-50 border border-zinc-200 shadow-sm text-xs font-semibold px-3 py-2 h-9"
                        >
                            {selectedIds.size === filteredTransactions.length && filteredTransactions.length > 0 ? "Deselect All" : "Select All"}
                        </GlassButton>
                        <div className="relative flex-1 md:w-64">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={14} />
                            <input
                                type="text"
                                placeholder="Search..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 pl-9 pr-4 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/10 placeholder:text-zinc-400"
                            />
                        </div>
                    </div>

                    {/* Right Toolbar: Filter + Export */}
                    <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                        <div className="relative">
                            <button
                                onClick={() => setIsFilterOpen(!isFilterOpen)}
                                className="px-3 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs font-semibold hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors flex items-center gap-2 shadow-sm"
                            >
                                <Filter size={14} className="text-zinc-500" /> Filter
                            </button>
                            {isFilterOpen && (
                                <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg shadow-xl z-20 overflow-hidden py-1">
                                    <button onClick={() => handleSort('category', 'asc')} className="w-full text-left px-4 py-2 text-xs font-medium hover:bg-zinc-50 dark:hover:bg-zinc-800">Category (A-Z)</button>
                                    <button onClick={() => handleSort('amount', 'desc')} className="w-full text-left px-4 py-2 text-xs font-medium hover:bg-zinc-50 dark:hover:bg-zinc-800">Price (High-Low)</button>
                                    <button onClick={() => handleSort('amount', 'asc')} className="w-full text-left px-4 py-2 text-xs font-medium hover:bg-zinc-50 dark:hover:bg-zinc-800">Price (Low-High)</button>
                                    <div className="h-px bg-zinc-100 dark:bg-zinc-800 my-1" />
                                    <button onClick={() => { setSortConfig(null); setIsFilterOpen(false); }} className="w-full text-left px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/10">Reset Sort</button>
                                </div>
                            )}
                        </div>
                        <button
                            onClick={() => exportToCSV(transactions, 'purchases')}
                            className="px-3 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs font-semibold hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors flex items-center gap-2 shadow-sm"
                        >
                            <Download size={14} className="text-zinc-500" /> Export
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-[11px] font-bold text-zinc-900 dark:text-zinc-100 uppercase bg-zinc-100/50 dark:bg-zinc-800/50 border-b border-zinc-200 dark:border-zinc-800 tracking-wider">
                            <tr>
                                <th className="px-6 py-3 w-4">
                                    <input
                                        type="checkbox"
                                        checked={selectedIds.size === filteredTransactions.length && filteredTransactions.length > 0}
                                        onChange={handleSelectAll}
                                        className="rounded border-zinc-300 dark:border-zinc-700 w-4 h-4 accent-zinc-900 dark:accent-white"
                                    />
                                </th>
                                <th className="px-6 py-3">Description</th>
                                <th className="px-6 py-3">Category</th>
                                <th className="px-6 py-3">Date</th>
                                <th className="px-6 py-3 text-right">Amount</th>
                                <th className="px-6 py-3 text-right"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                            {filteredTransactions.map((t) => (
                                <tr key={t.id} className={cn(
                                    "transition-colors group hover:bg-zinc-50 dark:hover:bg-zinc-800/50",
                                    selectedIds.has(t.id) ? "bg-indigo-50/50 dark:bg-indigo-900/20" : ""
                                )}>
                                    <td className="px-6 py-3">
                                        <input
                                            type="checkbox"
                                            checked={selectedIds.has(t.id)}
                                            onChange={() => toggleSelection(t.id)}
                                            className="rounded border-zinc-300 dark:border-zinc-700 w-4 h-4 accent-zinc-900 dark:accent-zinc-50"
                                        />
                                    </td>
                                    <td className="px-6 py-3 font-medium flex items-center gap-3 text-zinc-900 dark:text-zinc-100">
                                        <div className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500 flex items-center justify-center shrink-0 border border-zinc-200 dark:border-zinc-700">
                                            {getCategoryIcon(t.category)}
                                        </div>
                                        <span>{t.description}</span>
                                    </td>
                                    <td className="px-6 py-3">
                                        <span className={cn(
                                            "inline-flex px-2.5 py-1 rounded-md text-[10px] font-bold border max-w-[140px] truncate",
                                            !t.category || t.category === 'Other'
                                                ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/10 dark:text-amber-500 dark:border-amber-900/20"
                                                : "bg-zinc-100 text-zinc-700 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700"
                                        )}>
                                            {t.category || "Uncategorized"}
                                        </span>
                                    </td>
                                    <td className="px-6 py-3 text-zinc-500 text-xs tabular-nums">{new Date(t.date).toLocaleDateString()}</td>
                                    <td className="px-6 py-3 text-right font-bold text-zinc-900 dark:text-zinc-50 tabular-nums tracking-tight">
                                        ${t.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </td>
                                    <td className="px-6 py-3 text-right">
                                        <button
                                            onClick={() => handleDelete(t.id)}
                                            className="p-1.5 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-md transition-all opacity-0 group-hover:opacity-100"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
