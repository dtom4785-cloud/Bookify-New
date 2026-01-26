"use client";

import { useState, useEffect, useMemo } from "react";
import { supabase } from "@/lib/supabase";
import { motion, AnimatePresence } from "framer-motion";
import {
    Plus, Search, Filter, ArrowUpDown, MoreHorizontal, Calendar,
    List, Grid3X3, Download, Upload, ExternalLink, Trash2, Edit3,
    Pause, Play, CheckCircle2, AlertCircle, Clock, CreditCard,
    Tag, X, DollarSign, Bell, ChevronDown, Layers, TrendingUp, XCircle
} from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { AddSubscriptionModal } from "@/components/modals/add-subscription-modal";

// Types
interface Subscription {
    id: string;
    name: string;
    category: string;
    domain: string;
    billing_cycle: 'monthly' | 'annual' | 'quarterly';
    next_payment_date: string;
    amount: number;
    status: 'active' | 'trial' | 'canceled' | 'at_risk' | 'paused';
    payment_method?: string;
    logo?: string;
    notes?: string;
    created_at: string;
}

// Mock Data (for demonstration - will be replaced with real data)
const MOCK_SUBSCRIPTIONS: Subscription[] = [
    { id: '1', name: 'Klaviyo', category: 'Marketing', domain: 'klaviyo.com', billing_cycle: 'monthly', next_payment_date: '2026-02-12', amount: 299.00, status: 'active', logo: '📧', payment_method: 'Card', created_at: '2025-01-01T00:00:00Z' },
    { id: '2', name: 'Shopify', category: 'E-commerce', domain: 'shopify.com', billing_cycle: 'monthly', next_payment_date: '2026-02-05', amount: 79.00, status: 'active', logo: '🛍️', payment_method: 'Card', created_at: '2025-01-01T00:00:00Z' },
    { id: '3', name: 'Figma', category: 'Design', domain: 'figma.com', billing_cycle: 'annual', next_payment_date: '2026-06-15', amount: 144.00, status: 'active', logo: '🎨', payment_method: 'Card', created_at: '2025-01-01T00:00:00Z' },
    { id: '4', name: 'Notion', category: 'Productivity', domain: 'notion.so', billing_cycle: 'monthly', next_payment_date: '2026-02-01', amount: 10.00, status: 'trial', logo: '📝', payment_method: 'Card', created_at: '2025-01-01T00:00:00Z' },
    { id: '5', name: 'Slack', category: 'Communication', domain: 'slack.com', billing_cycle: 'monthly', next_payment_date: '2026-02-08', amount: 42.00, status: 'active', logo: '💬', payment_method: 'Card', created_at: '2025-01-01T00:00:00Z' },
    { id: '6', name: 'AWS', category: 'Infrastructure', domain: 'aws.amazon.com', billing_cycle: 'monthly', next_payment_date: '2026-02-01', amount: 156.00, status: 'at_risk', logo: '☁️', payment_method: 'ACH', created_at: '2025-01-01T00:00:00Z' },
    { id: '7', name: 'Zoom', category: 'Communication', domain: 'zoom.us', billing_cycle: 'annual', next_payment_date: '2026-03-22', amount: 149.90, status: 'active', logo: '📹', payment_method: 'Card', created_at: '2025-01-01T00:00:00Z' },
    { id: '8', name: 'GitHub', category: 'Development', domain: 'github.com', billing_cycle: 'monthly', next_payment_date: '2026-02-15', amount: 21.00, status: 'active', logo: '🐙', payment_method: 'Card', created_at: '2025-01-01T00:00:00Z' },
    { id: '9', name: 'Dropbox', category: 'Storage', domain: 'dropbox.com', billing_cycle: 'annual', next_payment_date: '2026-08-10', amount: 119.88, status: 'canceled', logo: '📦', payment_method: 'PayPal', created_at: '2025-01-01T00:00:00Z' },
    { id: '10', name: 'Mailchimp', category: 'Marketing', domain: 'mailchimp.com', billing_cycle: 'monthly', next_payment_date: '2026-02-18', amount: 75.00, status: 'paused', logo: '📮', payment_method: 'Card', created_at: '2025-01-01T00:00:00Z' },
];

const CATEGORIES = ['All', 'Marketing', 'E-commerce', 'Design', 'Productivity', 'Communication', 'Infrastructure', 'Development', 'Storage'];
const STATUS_OPTIONS = ['All', 'Active', 'Trial', 'Paused', 'At Risk', 'Canceled'];
const BILLING_CYCLES = ['All', 'Monthly', 'Annual', 'Quarterly'];
const PAYMENT_METHODS = ['All', 'Card', 'ACH', 'PayPal', 'Other'];

const formatCurrency = (amount: number) => `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const getStatusConfig = (status: Subscription['status']) => {
    switch (status) {
        case 'active': return { label: 'Active', bg: 'bg-emerald-50 dark:bg-emerald-900/20', text: 'text-emerald-700 dark:text-emerald-400', dot: 'bg-emerald-500' };
        case 'trial': return { label: 'Trial', bg: 'bg-blue-50 dark:bg-blue-900/20', text: 'text-blue-700 dark:text-blue-400', dot: 'bg-blue-500' };
        case 'paused': return { label: 'Paused', bg: 'bg-zinc-100 dark:bg-zinc-800', text: 'text-zinc-600 dark:text-zinc-400', dot: 'bg-zinc-400' };
        case 'at_risk': return { label: 'At Risk', bg: 'bg-amber-50 dark:bg-amber-900/20', text: 'text-amber-700 dark:text-amber-400', dot: 'bg-amber-500' };
        case 'canceled': return { label: 'Canceled', bg: 'bg-zinc-100 dark:bg-zinc-800', text: 'text-zinc-500 dark:text-zinc-500', dot: 'bg-zinc-400' };
        default: return { label: status, bg: 'bg-zinc-100', text: 'text-zinc-600', dot: 'bg-zinc-400' };
    }
};

export default function SubscriptionsPage() {
    const router = useRouter();
    const [subscriptions, setSubscriptions] = useState<Subscription[]>(MOCK_SUBSCRIPTIONS);
    const [isLoading, setIsLoading] = useState(false);
    const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
    const [showAddModal, setShowAddModal] = useState(false);

    // Filters & Sorting
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState<'next_payment' | 'amount_high' | 'amount_low' | 'name' | 'status'>('next_payment');
    const [filterCategory, setFilterCategory] = useState('All');
    const [filterStatus, setFilterStatus] = useState('All');
    const [filterCycle, setFilterCycle] = useState('All');
    const [filterPayment, setFilterPayment] = useState('All');

    // UI State
    const [showSortMenu, setShowSortMenu] = useState(false);
    const [showFilterMenu, setShowFilterMenu] = useState(false);
    const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
    const [activeRowMenu, setActiveRowMenu] = useState<string | null>(null);
    const [highlightedRow, setHighlightedRow] = useState<string | null>(null);

    // Computed data
    const filteredSubscriptions = useMemo(() => {
        let result = [...subscriptions];

        // Search
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            result = result.filter(s =>
                s.name.toLowerCase().includes(query) ||
                s.domain.toLowerCase().includes(query) ||
                s.category.toLowerCase().includes(query)
            );
        }

        // Category filter
        if (filterCategory !== 'All') {
            result = result.filter(s => s.category === filterCategory);
        }

        // Status filter
        if (filterStatus !== 'All') {
            result = result.filter(s => s.status === filterStatus.toLowerCase().replace(' ', '_'));
        }

        // Billing cycle filter
        if (filterCycle !== 'All') {
            result = result.filter(s => s.billing_cycle === filterCycle.toLowerCase());
        }

        // Payment method filter
        if (filterPayment !== 'All') {
            result = result.filter(s => s.payment_method === filterPayment);
        }

        // Sort
        switch (sortBy) {
            case 'next_payment':
                result.sort((a, b) => new Date(a.next_payment_date).getTime() - new Date(b.next_payment_date).getTime());
                break;
            case 'amount_high':
                result.sort((a, b) => b.amount - a.amount);
                break;
            case 'amount_low':
                result.sort((a, b) => a.amount - b.amount);
                break;
            case 'name':
                result.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case 'status':
                result.sort((a, b) => a.status.localeCompare(b.status));
                break;
        }

        return result;
    }, [subscriptions, searchQuery, sortBy, filterCategory, filterStatus, filterCycle, filterPayment]);

    // Analytics calculations
    const analytics = useMemo(() => {
        const active = subscriptions.filter(s => s.status === 'active' || s.status === 'trial' || s.status === 'at_risk');
        const trials = subscriptions.filter(s => s.status === 'trial');
        const canceled = subscriptions.filter(s => s.status === 'canceled');
        const atRisk = subscriptions.filter(s => s.status === 'at_risk');

        // Monthly spend (normalize annual to monthly)
        const monthlySpend = active.reduce((sum, s) => {
            if (s.billing_cycle === 'annual') return sum + (s.amount / 12);
            if (s.billing_cycle === 'quarterly') return sum + (s.amount / 3);
            return sum + s.amount;
        }, 0);

        // Next 30 days due
        const now = new Date();
        const thirtyDaysOut = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
        const upcomingRenewals = active.filter(s => {
            const paymentDate = new Date(s.next_payment_date);
            return paymentDate >= now && paymentDate <= thirtyDaysOut;
        });
        const next30DaysSpend = upcomingRenewals.reduce((sum, s) => sum + s.amount, 0);

        // Potential savings (canceled + at_risk normalized to monthly)
        const potentialSavings = [...canceled, ...atRisk].reduce((sum, s) => {
            if (s.billing_cycle === 'annual') return sum + (s.amount / 12);
            if (s.billing_cycle === 'quarterly') return sum + (s.amount / 3);
            return sum + s.amount;
        }, 0);

        return {
            monthlySpend,
            activeCount: active.length,
            trialsCount: trials.length,
            canceledCount: canceled.length,
            atRiskCount: atRisk.length,
            upcomingRenewalsCount: upcomingRenewals.length,
            next30DaysSpend,
            potentialSavings
        };
    }, [subscriptions]);

    // Handlers
    const handleAddSubscription = (data: any) => {
        const newSub: Subscription = {
            id: Date.now().toString(),
            name: data.serviceName,
            category: data.category || 'Other',
            domain: data.domain || '',
            billing_cycle: data.billingCycle?.toLowerCase() || 'monthly',
            next_payment_date: data.nextPaymentDate,
            amount: data.amount,
            status: 'active',
            payment_method: data.paymentMethod || 'Card',
            notes: data.notes,
            logo: data.logo || '📦',
            created_at: new Date().toISOString()
        };
        setSubscriptions(prev => [...prev, newSub]);
        setHighlightedRow(newSub.id);
        setTimeout(() => setHighlightedRow(null), 3000);
    };

    const handleSelectAll = () => {
        if (selectedRows.size === filteredSubscriptions.length) {
            setSelectedRows(new Set());
        } else {
            setSelectedRows(new Set(filteredSubscriptions.map(s => s.id)));
        }
    };

    const handleSelectRow = (id: string) => {
        const newSet = new Set(selectedRows);
        if (newSet.has(id)) {
            newSet.delete(id);
        } else {
            newSet.add(id);
        }
        setSelectedRows(newSet);
    };

    const handleBulkDelete = () => {
        if (confirm(`Delete ${selectedRows.size} subscription(s)?`)) {
            setSubscriptions(prev => prev.filter(s => !selectedRows.has(s.id)));
            setSelectedRows(new Set());
        }
    };

    const handleStatusChange = (id: string, newStatus: Subscription['status']) => {
        setSubscriptions(prev => prev.map(s => s.id === id ? { ...s, status: newStatus } : s));
        setActiveRowMenu(null);
    };

    const getSortLabel = (sort: typeof sortBy) => {
        switch (sort) {
            case 'next_payment': return 'Next payment';
            case 'amount_high': return 'Amount (high → low)';
            case 'amount_low': return 'Amount (low → high)';
            case 'name': return 'Name (A–Z)';
            case 'status': return 'Status';
        }
    };

    const activeFiltersCount = [filterCategory, filterStatus, filterCycle, filterPayment].filter(f => f !== 'All').length;

    return (
        <div className="space-y-6 pb-20">
            {/* ===== PAGE HEADER ===== */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Subscriptions</h1>
                    <p className="text-sm text-zinc-500 mt-0.5">Track your recurring tools, apps, and vendor payments in one place.</p>
                </div>
                <div className="flex items-center gap-3">
                    <button className="flex items-center gap-2 px-3 py-2 text-sm font-medium border border-zinc-200 dark:border-zinc-700 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors text-zinc-700 dark:text-zinc-300">
                        <Upload size={14} />
                        <span>Import</span>
                    </button>
                    <button className="flex items-center gap-2 px-3 py-2 text-sm font-medium border border-zinc-200 dark:border-zinc-700 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors text-zinc-700 dark:text-zinc-300">
                        <Download size={14} />
                        <span>Export</span>
                    </button>
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors shadow-sm"
                    >
                        <Plus size={16} />
                        <span>Add Subscription</span>
                    </button>
                </div>
            </div>

            {/* ===== SUMMARY STRIP ===== */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {/* Monthly Spend */}
                <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                        <div className="p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800">
                            <DollarSign size={14} className="text-zinc-500" />
                        </div>
                        <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Monthly Spend</span>
                    </div>
                    <p className="text-xl font-bold text-zinc-900 dark:text-zinc-50 tabular-nums">{formatCurrency(analytics.monthlySpend)}</p>
                    <p className="text-xs text-zinc-500 mt-0.5">Across all active subscriptions</p>
                </div>

                {/* Active Subscriptions */}
                <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                        <div className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-900/20">
                            <CheckCircle2 size={14} className="text-emerald-500" />
                        </div>
                        <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Active</span>
                    </div>
                    <p className="text-xl font-bold text-zinc-900 dark:text-zinc-50 tabular-nums">{analytics.activeCount}</p>
                    <p className="text-xs text-zinc-500 mt-0.5">
                        {analytics.trialsCount > 0 && <span className="text-blue-600">{analytics.trialsCount} trial</span>}
                        {analytics.trialsCount > 0 && analytics.canceledCount > 0 && ' · '}
                        {analytics.canceledCount > 0 && <span>{analytics.canceledCount} canceled</span>}
                        {analytics.trialsCount === 0 && analytics.canceledCount === 0 && 'subscriptions'}
                    </p>
                </div>

                {/* Next 30 Days */}
                <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                        <div className="p-1.5 rounded-lg bg-amber-50 dark:bg-amber-900/20">
                            <Calendar size={14} className="text-amber-500" />
                        </div>
                        <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Next 30 Days</span>
                    </div>
                    <p className="text-xl font-bold text-zinc-900 dark:text-zinc-50 tabular-nums">{formatCurrency(analytics.next30DaysSpend)}</p>
                    <p className="text-xs text-zinc-500 mt-0.5">{analytics.upcomingRenewalsCount} upcoming renewals</p>
                </div>

                {/* Potential Savings */}
                <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                        <div className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-900/20">
                            <TrendingUp size={14} className="text-rose-500" />
                        </div>
                        <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Potential Savings</span>
                    </div>
                    <p className="text-xl font-bold text-zinc-900 dark:text-zinc-50 tabular-nums">{formatCurrency(analytics.potentialSavings)}</p>
                    <p className="text-xs text-zinc-500 mt-0.5">Unused or at-risk tools</p>
                </div>
            </div>

            {/* ===== CONTROL BAR ===== */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    {/* Search */}
                    <div className="relative">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search subscriptions..."
                            className="w-64 pl-9 pr-4 py-2 text-sm bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    {/* View Toggle */}
                    <div className="flex items-center gap-1 p-1 bg-zinc-100 dark:bg-zinc-800 rounded-lg border border-zinc-200 dark:border-zinc-700">
                        <button
                            onClick={() => setViewMode('list')}
                            className={cn(
                                "p-1.5 rounded-md transition-all",
                                viewMode === 'list'
                                    ? "bg-white dark:bg-zinc-900 shadow-sm text-zinc-900 dark:text-zinc-50"
                                    : "text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
                            )}
                        >
                            <List size={16} />
                        </button>
                        <button
                            onClick={() => setViewMode('grid')}
                            className={cn(
                                "p-1.5 rounded-md transition-all",
                                viewMode === 'grid'
                                    ? "bg-white dark:bg-zinc-900 shadow-sm text-zinc-900 dark:text-zinc-50"
                                    : "text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
                            )}
                        >
                            <Grid3X3 size={16} />
                        </button>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    {/* Sort */}
                    <div className="relative">
                        <button
                            onClick={() => { setShowSortMenu(!showSortMenu); setShowFilterMenu(false); }}
                            className="flex items-center gap-2 px-3 py-2 text-sm font-medium border border-zinc-200 dark:border-zinc-700 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
                        >
                            <ArrowUpDown size={14} />
                            <span>{getSortLabel(sortBy)}</span>
                            <ChevronDown size={14} className={cn("transition-transform", showSortMenu && "rotate-180")} />
                        </button>

                        {showSortMenu && (
                            <>
                                <div className="fixed inset-0 z-40" onClick={() => setShowSortMenu(false)} />
                                <div className="absolute right-0 top-full mt-2 z-50 w-48 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg shadow-lg py-1">
                                    {[
                                        { value: 'next_payment', label: 'Next payment' },
                                        { value: 'amount_high', label: 'Amount (high → low)' },
                                        { value: 'amount_low', label: 'Amount (low → high)' },
                                        { value: 'name', label: 'Name (A–Z)' },
                                        { value: 'status', label: 'Status' },
                                    ].map(option => (
                                        <button
                                            key={option.value}
                                            onClick={() => { setSortBy(option.value as any); setShowSortMenu(false); }}
                                            className={cn(
                                                "w-full px-3 py-2 text-left text-sm transition-colors flex items-center justify-between",
                                                sortBy === option.value
                                                    ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50"
                                                    : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                                            )}
                                        >
                                            {option.label}
                                            {sortBy === option.value && <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />}
                                        </button>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>

                    {/* Filter */}
                    <div className="relative">
                        <button
                            onClick={() => { setShowFilterMenu(!showFilterMenu); setShowSortMenu(false); }}
                            className={cn(
                                "flex items-center gap-2 px-3 py-2 text-sm font-medium border rounded-lg transition-colors",
                                activeFiltersCount > 0
                                    ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-600"
                                    : "border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                            )}
                        >
                            <Filter size={14} />
                            <span>Filter</span>
                            {activeFiltersCount > 0 && (
                                <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">
                                    {activeFiltersCount}
                                </span>
                            )}
                        </button>

                        {showFilterMenu && (
                            <>
                                <div className="fixed inset-0 z-40" onClick={() => setShowFilterMenu(false)} />
                                <div className="absolute right-0 top-full mt-2 z-50 w-72 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg shadow-lg p-4 space-y-4">
                                    {/* Category Filter */}
                                    <div>
                                        <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block mb-2">Category</label>
                                        <select
                                            value={filterCategory}
                                            onChange={(e) => setFilterCategory(e.target.value)}
                                            className="w-full px-3 py-2 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg"
                                        >
                                            {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                                        </select>
                                    </div>

                                    {/* Status Filter */}
                                    <div>
                                        <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block mb-2">Status</label>
                                        <select
                                            value={filterStatus}
                                            onChange={(e) => setFilterStatus(e.target.value)}
                                            className="w-full px-3 py-2 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg"
                                        >
                                            {STATUS_OPTIONS.map(status => <option key={status} value={status}>{status}</option>)}
                                        </select>
                                    </div>

                                    {/* Billing Cycle Filter */}
                                    <div>
                                        <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block mb-2">Billing Cycle</label>
                                        <select
                                            value={filterCycle}
                                            onChange={(e) => setFilterCycle(e.target.value)}
                                            className="w-full px-3 py-2 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg"
                                        >
                                            {BILLING_CYCLES.map(cycle => <option key={cycle} value={cycle}>{cycle}</option>)}
                                        </select>
                                    </div>

                                    {/* Payment Method Filter */}
                                    <div>
                                        <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block mb-2">Payment Method</label>
                                        <select
                                            value={filterPayment}
                                            onChange={(e) => setFilterPayment(e.target.value)}
                                            className="w-full px-3 py-2 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg"
                                        >
                                            {PAYMENT_METHODS.map(method => <option key={method} value={method}>{method}</option>)}
                                        </select>
                                    </div>

                                    {/* Clear Filters */}
                                    {activeFiltersCount > 0 && (
                                        <button
                                            onClick={() => { setFilterCategory('All'); setFilterStatus('All'); setFilterCycle('All'); setFilterPayment('All'); }}
                                            className="w-full py-2 text-sm font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-colors"
                                        >
                                            Clear all filters
                                        </button>
                                    )}
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* ===== BULK ACTIONS BAR ===== */}
            <AnimatePresence>
                {selectedRows.size > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="flex items-center justify-between px-4 py-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg"
                    >
                        <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                            {selectedRows.size} selected
                        </span>
                        <div className="flex items-center gap-2">
                            <button className="px-3 py-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:bg-white dark:hover:bg-zinc-800 rounded-md transition-colors">
                                Change category
                            </button>
                            <button className="px-3 py-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:bg-white dark:hover:bg-zinc-800 rounded-md transition-colors">
                                Change status
                            </button>
                            <button
                                onClick={handleBulkDelete}
                                className="px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-100 dark:hover:bg-rose-900/30 rounded-md transition-colors flex items-center gap-1"
                            >
                                <Trash2 size={12} />
                                Delete
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ===== SUBSCRIPTIONS TABLE ===== */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm overflow-hidden">
                {filteredSubscriptions.length === 0 ? (
                    /* Empty State */
                    <div className="py-16 px-6 text-center">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-zinc-100 dark:bg-zinc-800 mb-4">
                            <Layers size={28} className="text-zinc-400" />
                        </div>
                        <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 mb-2">
                            {searchQuery || activeFiltersCount > 0 ? 'No subscriptions found' : 'No subscriptions tracked yet'}
                        </h3>
                        <p className="text-sm text-zinc-500 max-w-md mx-auto mb-6">
                            {searchQuery || activeFiltersCount > 0
                                ? 'Try adjusting your search or filters to find what you\'re looking for.'
                                : 'Add your SaaS tools, Shopify apps, and vendor contracts to see your recurring spend in one place.'}
                        </p>
                        {!(searchQuery || activeFiltersCount > 0) && (
                            <div className="flex items-center justify-center gap-3">
                                <button
                                    onClick={() => setShowAddModal(true)}
                                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                                >
                                    <Plus size={16} />
                                    Add your first subscription
                                </button>
                                <button className="text-sm font-medium text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors">
                                    Import from bank feed
                                </button>
                            </div>
                        )}
                    </div>
                ) : viewMode === 'list' ? (
                    /* List View */
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-200 dark:border-zinc-700">
                                    <th className="px-4 py-3 text-left">
                                        <input
                                            type="checkbox"
                                            checked={selectedRows.size === filteredSubscriptions.length && filteredSubscriptions.length > 0}
                                            onChange={handleSelectAll}
                                            className="w-4 h-4 rounded border-zinc-300 dark:border-zinc-600 text-blue-600 focus:ring-blue-500"
                                        />
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-zinc-500 uppercase tracking-wider">Subscription</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-zinc-500 uppercase tracking-wider">Category</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-zinc-500 uppercase tracking-wider">Billing</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-zinc-500 uppercase tracking-wider">Next Payment</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-zinc-500 uppercase tracking-wider">Status</th>
                                    <th className="px-4 py-3 text-right text-xs font-semibold text-zinc-500 uppercase tracking-wider">Amount</th>
                                    <th className="px-4 py-3 w-12"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                                {filteredSubscriptions.map(sub => {
                                    const statusConfig = getStatusConfig(sub.status);
                                    const isHighlighted = highlightedRow === sub.id;

                                    return (
                                        <tr
                                            key={sub.id}
                                            className={cn(
                                                "group transition-colors",
                                                selectedRows.has(sub.id)
                                                    ? "bg-blue-50/50 dark:bg-blue-900/10"
                                                    : "hover:bg-zinc-50 dark:hover:bg-zinc-800/50",
                                                isHighlighted && "bg-emerald-50 dark:bg-emerald-900/20 animate-pulse"
                                            )}
                                        >
                                            <td className="px-4 py-4">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedRows.has(sub.id)}
                                                    onChange={() => handleSelectRow(sub.id)}
                                                    className="w-4 h-4 rounded border-zinc-300 dark:border-zinc-600 text-blue-600 focus:ring-blue-500"
                                                />
                                            </td>
                                            <td className="px-4 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-xl">
                                                        {sub.logo || sub.name.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-zinc-900 dark:text-zinc-50">{sub.name}</p>
                                                        <p className="text-xs text-zinc-500">{sub.domain}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-4">
                                                <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                                                    {sub.category}
                                                </span>
                                            </td>
                                            <td className="px-4 py-4 text-zinc-600 dark:text-zinc-400 capitalize">
                                                {sub.billing_cycle}
                                            </td>
                                            <td className="px-4 py-4">
                                                <div>
                                                    <p className="text-zinc-900 dark:text-zinc-50">{new Date(sub.next_payment_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
                                                    <p className="text-xs text-zinc-500">{formatCurrency(sub.amount)}</p>
                                                </div>
                                            </td>
                                            <td className="px-4 py-4">
                                                <span className={cn(
                                                    "inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium",
                                                    statusConfig.bg, statusConfig.text
                                                )}>
                                                    <span className={cn("w-1.5 h-1.5 rounded-full", statusConfig.dot)} />
                                                    {statusConfig.label}
                                                </span>
                                            </td>
                                            <td className="px-4 py-4 text-right">
                                                <p className="font-semibold text-zinc-900 dark:text-zinc-50 tabular-nums">{formatCurrency(sub.amount)}</p>
                                                <p className="text-xs text-zinc-500">/ {sub.billing_cycle === 'monthly' ? 'mo' : sub.billing_cycle === 'annual' ? 'yr' : 'qtr'}</p>
                                            </td>
                                            <td className="px-4 py-4">
                                                <div className="relative">
                                                    <button
                                                        onClick={() => setActiveRowMenu(activeRowMenu === sub.id ? null : sub.id)}
                                                        className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors text-zinc-400 hover:text-zinc-600"
                                                    >
                                                        <MoreHorizontal size={16} />
                                                    </button>

                                                    {activeRowMenu === sub.id && (
                                                        <>
                                                            <div className="fixed inset-0 z-40" onClick={() => setActiveRowMenu(null)} />
                                                            <div className="absolute right-0 top-full mt-1 z-50 w-44 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg shadow-lg py-1">
                                                                <button className="w-full px-3 py-2 text-left text-sm text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 flex items-center gap-2">
                                                                    <Edit3 size={14} /> Edit
                                                                </button>
                                                                <button className="w-full px-3 py-2 text-left text-sm text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 flex items-center gap-2">
                                                                    <ExternalLink size={14} /> View website
                                                                </button>
                                                                <hr className="my-1 border-zinc-100 dark:border-zinc-800" />
                                                                {sub.status === 'active' && (
                                                                    <button
                                                                        onClick={() => handleStatusChange(sub.id, 'paused')}
                                                                        className="w-full px-3 py-2 text-left text-sm text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 flex items-center gap-2"
                                                                    >
                                                                        <Pause size={14} /> Pause
                                                                    </button>
                                                                )}
                                                                {sub.status === 'paused' && (
                                                                    <button
                                                                        onClick={() => handleStatusChange(sub.id, 'active')}
                                                                        className="w-full px-3 py-2 text-left text-sm text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 flex items-center gap-2"
                                                                    >
                                                                        <Play size={14} /> Resume
                                                                    </button>
                                                                )}
                                                                <button
                                                                    onClick={() => handleStatusChange(sub.id, 'canceled')}
                                                                    className="w-full px-3 py-2 text-left text-sm text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 flex items-center gap-2"
                                                                >
                                                                    <XCircle size={14} /> Cancel
                                                                </button>
                                                            </div>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    /* Grid View */
                    <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredSubscriptions.map(sub => {
                            const statusConfig = getStatusConfig(sub.status);

                            return (
                                <div
                                    key={sub.id}
                                    className={cn(
                                        "p-4 rounded-xl border transition-all hover:shadow-md",
                                        selectedRows.has(sub.id)
                                            ? "border-blue-500 bg-blue-50/50 dark:bg-blue-900/10"
                                            : "border-zinc-200 dark:border-zinc-700 hover:border-zinc-300 dark:hover:border-zinc-600"
                                    )}
                                >
                                    <div className="flex items-start justify-between mb-3">
                                        <div className="flex items-center gap-3">
                                            <div className="w-12 h-12 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-2xl">
                                                {sub.logo || sub.name.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="font-semibold text-zinc-900 dark:text-zinc-50">{sub.name}</p>
                                                <p className="text-xs text-zinc-500">{sub.domain}</p>
                                            </div>
                                        </div>
                                        <span className={cn(
                                            "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium",
                                            statusConfig.bg, statusConfig.text
                                        )}>
                                            <span className={cn("w-1 h-1 rounded-full", statusConfig.dot)} />
                                            {statusConfig.label}
                                        </span>
                                    </div>
                                    <div className="flex items-end justify-between">
                                        <div>
                                            <p className="text-xs text-zinc-500 mb-0.5">Next payment</p>
                                            <p className="text-sm text-zinc-700 dark:text-zinc-300">
                                                {new Date(sub.next_payment_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-lg font-bold text-zinc-900 dark:text-zinc-50 tabular-nums">{formatCurrency(sub.amount)}</p>
                                            <p className="text-xs text-zinc-500">/ {sub.billing_cycle === 'monthly' ? 'month' : sub.billing_cycle === 'annual' ? 'year' : 'quarter'}</p>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Add Subscription Modal */}
            <AddSubscriptionModal
                isOpen={showAddModal}
                onClose={() => setShowAddModal(false)}
                onSave={handleAddSubscription}
            />
        </div>
    );
}
