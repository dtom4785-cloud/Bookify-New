"use client";

import { useState, useEffect, useMemo } from "react";
import { supabase } from "@/lib/supabase";
import { GlassCard } from "@/components/ui/glass-card";
import { motion, AnimatePresence } from "framer-motion";
import {
    ArrowLeft, TrendingUp, TrendingDown, Sparkles, ChevronRight,
    Activity, ShoppingBag, Server, Box, Wallet, Download, ExternalLink,
    AlertCircle, CheckCircle2, Lightbulb, DollarSign, ArrowUpRight,
    Calendar, Info
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
    AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
    LineChart, Line, PieChart, Pie, Cell, BarChart, Bar
} from 'recharts';
import { InsightPanel } from "@/components/analytics/insight-panel";
import { cn } from "@/lib/utils";

interface Transaction {
    id: number;
    amount: number;
    type: 'income' | 'expense';
    category: string;
    date: string;
    description: string;
}

// Semantic color palette
const EXPENSE_COLORS = ['#7c3aed', '#8b5cf6', '#a78bfa', '#c4b5fd', '#ddd6fe'];

const formatCurrency = (amount: number) => {
    return `$${Math.abs(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

export default function AnalyticsPage() {
    const router = useRouter();
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [savingsAccounts, setSavingsAccounts] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d'>('30d');
    const [viewMode, setViewMode] = useState<'bookify' | 'shopify'>('bookify');
    const [showGlow, setShowGlow] = useState(false);
    const [showInsightPanel, setShowInsightPanel] = useState(false);
    const [user, setUser] = useState<any>(null);

    const DATE_RANGE_CONFIG = {
        '7d': { label: 'Last 7 days', days: 7, chartLabel: '7D' },
        '30d': { label: 'Last 30 days', days: 30, chartLabel: '30D' },
        '90d': { label: 'Last 90 days', days: 90, chartLabel: '90D' },
    };

    useEffect(() => {
        const savedFilter = localStorage.getItem('bookify_dashboard_shopify_filter');
        if (savedFilter === 'true') {
            setViewMode('shopify');
        } else {
            setViewMode('bookify');
        }
    }, []);

    useEffect(() => {
        if (viewMode === 'shopify') {
            localStorage.setItem('bookify_dashboard_shopify_filter', 'true');
            setShowGlow(true);
            const timer = setTimeout(() => setShowGlow(false), 2500);
            return () => clearTimeout(timer);
        } else {
            localStorage.setItem('bookify_dashboard_shopify_filter', 'false');
            setShowGlow(false);
        }
    }, [viewMode]);

    useEffect(() => {
        let transactionSubscription: any;

        const checkSession = async () => {
            const { data: { session }, error } = await supabase.auth.getSession();
            if (error || !session) {
                router.replace('/login');
                return;
            }
            setUser(session.user);
            setupRealtime(session.user.id);
        };

        const setupRealtime = async (userId: string) => {
            const fetchTransactions = async () => {
                const { data: txData } = await supabase
                    .from('transactions')
                    .select('*')
                    .order('date', { ascending: false });
                if (txData) setTransactions(txData);
                setIsLoading(false);
            };

            const fetchSavings = async () => {
                const { data } = await supabase.from('savings_accounts').select('*');
                if (data) setSavingsAccounts(data);
            };

            fetchTransactions();
            fetchSavings();

            transactionSubscription = supabase.channel('transactions_channel')
                .on('postgres_changes', { event: '*', schema: 'public', table: 'transactions', filter: `user_id=eq.${userId}` }, () => {
                    fetchTransactions();
                })
                .subscribe();
        };

        checkSession();

        const { data: { subscription: authListener } } = supabase.auth.onAuthStateChange(async (_event, session) => {
            if (session?.user) {
                setUser(session.user);
                if (transactionSubscription) supabase.removeChannel(transactionSubscription);
                setupRealtime(session.user.id);
            } else {
                router.replace('/login');
            }
        });

        return () => {
            authListener.unsubscribe();
            if (transactionSubscription) supabase.removeChannel(transactionSubscription);
        };
    }, [router]);

    // --- AI PERSISTENCE & STATE ---
    const [isAiEnabled, setIsAiEnabled] = useState(false);

    useEffect(() => {
        const storedState = localStorage.getItem('bookify_ai_active');
        setIsAiEnabled(storedState === 'true');
    }, []);

    const toggleAi = () => {
        const newState = !isAiEnabled;
        setIsAiEnabled(newState);
        if (newState) {
            localStorage.setItem('bookify_ai_active', 'true');
        } else {
            localStorage.removeItem('bookify_ai_active');
        }
    };

    // --- ANALYTICS ENGINE ---
    const analytics = useMemo(() => {
        // Global empty check (New User) - Returns null to trigger "Get Started" page
        if (transactions.length === 0) return null;

        // 1. Filter by View Mode (Source)
        let sourceFilteredTx = transactions;
        if (viewMode === 'shopify') {
            sourceFilteredTx = transactions.filter(t => (t as any).external_id?.startsWith('shopify_'));
        }

        // Filtered empty check (Existing User, but empty view) - Returns Zero Object
        if (sourceFilteredTx.length === 0) {
            return {
                totalRevenue: 0,
                totalExpenses: 0,
                netProfit: 0,
                profitMargin: 0,
                estimatedTax: 0,
                expenseRatio: 0,
                revenueChange: 0,
                expenseChange: 0,
                profitChange: 0,
                taxChange: 0,
                dailyData: [],
                categoryData: [],
                marginData: [],
                insights: [{
                    type: 'info',
                    category: 'No Data',
                    text: `No ${viewMode === 'shopify' ? 'Shopify' : ''} transactions found for this period.`,
                    action: 'Check filters'
                }]
            };
        };

        const now = new Date();
        const cutoffDate = new Date();
        const config = DATE_RANGE_CONFIG[dateRange];
        cutoffDate.setDate(now.getDate() - config.days);

        // Previous period for comparison
        const prevCutoffStart = new Date(cutoffDate);
        prevCutoffStart.setDate(prevCutoffStart.getDate() - config.days);

        const filteredTx = sourceFilteredTx.filter(t => new Date(t.date) >= cutoffDate);
        const prevPeriodTx = sourceFilteredTx.filter(t => {
            const txDate = new Date(t.date);
            return txDate >= prevCutoffStart && txDate < cutoffDate;
        });

        // A. Core Metrics
        const totalRevenue = filteredTx.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
        const totalExpenses = filteredTx.filter(t => t.type === 'expense').reduce((sum, t) => sum + Math.abs(t.amount), 0);
        const netProfit = totalRevenue - totalExpenses;
        const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;
        const estimatedTax = Math.max(0, netProfit * 0.20);
        const expenseRatio = totalRevenue > 0 ? (totalExpenses / totalRevenue) * 100 : 0;

        // Previous period metrics for deltas
        const prevRevenue = prevPeriodTx.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
        const prevExpenses = prevPeriodTx.filter(t => t.type === 'expense').reduce((sum, t) => sum + Math.abs(t.amount), 0);
        const prevProfit = prevRevenue - prevExpenses;
        const prevTax = Math.max(0, prevProfit * 0.20);

        const revenueChange = prevRevenue > 0 ? ((totalRevenue - prevRevenue) / prevRevenue) * 100 : 0;
        const expenseChange = prevExpenses > 0 ? ((totalExpenses - prevExpenses) / prevExpenses) * 100 : 0;
        const profitChange = prevProfit > 0 ? ((netProfit - prevProfit) / prevProfit) * 100 : (netProfit > 0 ? 100 : 0);
        const taxChange = prevTax > 0 ? ((estimatedTax - prevTax) / prevTax) * 100 : 0;

        // B. Daily Data for Charts
        const dailyMap = new Map<string, { date: string, income: number, expense: number, profit: number }>();
        for (let d = new Date(cutoffDate); d <= now; d.setDate(d.getDate() + 1)) {
            const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            dailyMap.set(dateStr, { date: dateStr, income: 0, expense: 0, profit: 0 });
        }
        filteredTx.forEach(t => {
            const dateStr = new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            if (dailyMap.has(dateStr)) {
                const entry = dailyMap.get(dateStr)!;
                if (t.type === 'income') entry.income += t.amount;
                else entry.expense += Math.abs(t.amount);
                entry.profit = entry.income - entry.expense;
            }
        });
        const dailyData = Array.from(dailyMap.values());

        // C. Category Breakdown
        const categoryDataRaw = filteredTx.filter(t => t.type === 'expense').reduce((acc, t) => {
            acc[t.category || 'Uncategorized'] = (acc[t.category || 'Uncategorized'] || 0) + Math.abs(t.amount);
            return acc;
        }, {} as Record<string, number>);
        const categoryData = Object.entries(categoryDataRaw)
            .map(([name, value], index) => ({
                name,
                value,
                percentage: totalExpenses > 0 ? (value / totalExpenses) * 100 : 0,
                color: EXPENSE_COLORS[index % EXPENSE_COLORS.length]
            }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 6);

        // D. Profit Margin Trend
        const marginData = dailyData.map(d => ({
            date: d.date,
            margin: d.income > 0 ? ((d.income - d.expense) / d.income) * 100 : 0
        }));

        // E. Smart Insights (Professional Analyst Tone)
        const insights: { type: 'positive' | 'warning' | 'info'; category: string; text: string; action?: string }[] = [];

        if (filteredTx.length === 0) {
            insights.push({
                type: 'info',
                category: 'Status',
                text: 'Data is up to date. No anomalies detected for this period.',
                action: 'Refresh data'
            });
        } else {
            if (profitMargin >= 30) {
                insights.push({
                    type: 'positive',
                    category: 'Profitability',
                    text: `Profit margin is healthy at ${profitMargin.toFixed(1)}%, indicating strong operational efficiency.`,
                    action: 'View profit trends'
                });
            } else if (profitMargin < 10 && profitMargin >= 0) {
                insights.push({
                    type: 'warning',
                    category: 'Profitability',
                    text: `Profit margin sits at ${profitMargin.toFixed(1)}% - cost structure review recommended.`,
                    action: 'Analyze expenses'
                });
            } else if (profitMargin < 0) {
                insights.push({
                    type: 'warning',
                    category: 'Profitability',
                    text: 'Operations are running at a net loss for this period. Expense reduction advised.',
                    action: 'View expense breakdown'
                });
            }

            if (categoryData.length > 0) {
                const topCategory = categoryData[0];
                insights.push({
                    type: 'info',
                    category: 'Cost Driver',
                    text: `${topCategory.name} remains the primary expense, accounting for ${topCategory.percentage.toFixed(0)}% of total costs.`,
                    action: 'Drill into category'
                });
            }

            if (expenseChange > 20) {
                insights.push({
                    type: 'warning',
                    category: 'Expense Alert',
                    text: `Operating expenses increased by ${expenseChange.toFixed(0)}% compared to the prior period.`,
                    action: 'Compare periods'
                });
            } else if (expenseChange < -10) {
                insights.push({
                    type: 'positive',
                    category: 'Cost Savings',
                    text: `Operating expenses decreased by ${Math.abs(expenseChange).toFixed(0)}% relative to the previous period.`,
                    action: 'View savings'
                });
            }

            if (estimatedTax > 1000) {
                insights.push({
                    type: 'info',
                    category: 'Tax Planning',
                    text: `Estimated tax liability is ${formatCurrency(estimatedTax)} based on current net income.`,
                    action: 'Tax settings'
                });
            }
        }

        return {
            totalRevenue,
            totalExpenses,
            netProfit,
            profitMargin,
            estimatedTax,
            expenseRatio,
            revenueChange,
            expenseChange,
            profitChange,
            taxChange,
            dailyData,
            categoryData,
            marginData,
            insights: insights.slice(0, 4)
        };
    }, [transactions, dateRange, viewMode]);

    if (isLoading) {
        return (
            <div className="pb-20 space-y-8">
                <div className="flex items-center gap-4">
                    <button onClick={() => router.back()} className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-full transition-colors">
                        <ArrowLeft size={20} />
                    </button>
                    <h1 className="text-2xl font-bold">Deep Analytics</h1>
                </div>
                <div className="grid grid-cols-4 gap-4">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="h-36 rounded-xl bg-zinc-100 dark:bg-zinc-800 animate-pulse" />
                    ))}
                </div>
            </div>
        );
    }

    // Empty State
    if (!analytics || transactions.length === 0) {
        return (
            <div className="pb-20 space-y-8">
                <div className="flex items-center gap-4">
                    <button onClick={() => router.back()} className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-full transition-colors">
                        <ArrowLeft size={20} />
                    </button>
                    <h1 className="text-2xl font-bold">Deep Analytics</h1>
                </div>
                <GlassCard className="p-12 text-center flex flex-col items-center justify-center min-h-[400px]">
                    <div className="w-16 h-16 bg-gray-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mb-4">
                        <Activity size={32} className="text-muted-foreground" />
                    </div>
                    <h3 className="text-xl font-bold mb-2">No Financial Data Yet</h3>
                    <p className="text-muted-foreground max-w-md mb-6">
                        Connect your bank or Shopify store to start tracking your revenue, expenses, and profit margins automatically.
                    </p>
                    <div className="flex gap-4">
                        <button onClick={() => router.push('/sales/new')} className="px-4 py-2 text-sm font-medium border border-zinc-200 dark:border-zinc-700 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors">
                            Add Manual Transaction
                        </button>
                        <button className="px-4 py-2 text-sm font-medium bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 rounded-lg hover:opacity-90 transition-opacity" onClick={() => router.push('/settings/shopify')}>
                            Connect Shopify
                        </button>
                    </div>
                </GlassCard>
            </div>
        );
    }

    const config = DATE_RANGE_CONFIG[dateRange];

    return (
        <div className="pb-20 space-y-8 relative">
            {/* Shopify Switch Animation */}
            <AnimatePresence>
                {showGlow && (
                    <div className="fixed inset-0 z-[9999] pointer-events-none flex items-end justify-end p-8">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="bg-zinc-900 text-white px-6 py-4 rounded-xl font-bold text-sm shadow-2xl border border-white/10 flex items-center gap-3"
                        >
                            <ShoppingBag className="text-[#95BF47]" size={20} />
                            <div>
                                <p>Successfully Switched</p>
                                <p className="text-xs text-zinc-400 font-normal">Now viewing real-time Shopify data</p>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* ===== HEADER ===== */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <button onClick={() => router.back()} className="p-2 -ml-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100">
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Deep Analytics</h1>
                        <p className="text-sm text-zinc-500 mt-0.5">Financial performance & profitability</p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    {/* Data Source Toggle */}
                    <button
                        onClick={() => setViewMode(viewMode === 'bookify' ? 'shopify' : 'bookify')}
                        className={cn(
                            "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all border",
                            viewMode === 'shopify'
                                ? "bg-[#95BF47]/10 text-[#95BF47] border-[#95BF47]/20"
                                : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                        )}
                    >
                        {viewMode === 'shopify' ? <ShoppingBag size={14} /> : <Box size={14} />}
                        <span>{viewMode === 'shopify' ? 'Shopify Data' : 'Bookify Data'}</span>
                        {viewMode === 'shopify' && <span className="w-1.5 h-1.5 rounded-full bg-[#95BF47] animate-pulse" />}
                    </button>



                    {/* Time Range Toggles */}
                    <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800 p-1 rounded-lg border border-zinc-200 dark:border-zinc-700">
                        {(['7d', '30d', '90d'] as const).map((range) => (
                            <button
                                key={range}
                                onClick={() => setDateRange(range)}
                                className={cn(
                                    "px-3 py-1.5 text-xs font-semibold rounded-md transition-all",
                                    dateRange === range
                                        ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 shadow-sm"
                                        : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
                                )}
                            >
                                {DATE_RANGE_CONFIG[range].chartLabel}
                            </button>
                        ))}
                    </div>

                    {/* Export */}
                    <button className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 rounded-lg hover:opacity-90 transition-opacity">
                        <Download size={14} />
                        <span>Export</span>
                    </button>
                </div>
            </div>

            {/* ===== KPI CARDS (MUST REMAIN) ===== */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {/* Revenue - Layered Card */}
                <div className="relative">
                    {/* Grey Background Layer */}
                    <div className="absolute inset-0 translate-x-1 translate-y-1 rounded-xl bg-zinc-200 dark:bg-zinc-800"></div>
                    {/* White Foreground Layer */}
                    <div className="relative p-5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm">
                        <div className="flex justify-between items-start mb-3">
                            <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Revenue</p>
                            <div className={cn(
                                "flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold",
                                analytics.revenueChange >= 0
                                    ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400"
                                    : "bg-rose-50 text-rose-600 dark:bg-rose-900/20 dark:text-rose-400"
                            )}>
                                {analytics.revenueChange >= 0 ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                                {analytics.revenueChange >= 0 ? '+' : ''}{analytics.revenueChange.toFixed(1)}%
                            </div>
                        </div>
                        <h3 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 tabular-nums tracking-tight">
                            {formatCurrency(analytics.totalRevenue)}
                        </h3>
                        <p className="text-xs text-zinc-500 mt-1">Gross income · {config.label}</p>
                    </div>
                </div>

                {/* Expenses - Layered Card */}
                <div className="relative">
                    {/* Grey Background Layer */}
                    <div className="absolute inset-0 translate-x-1 translate-y-1 rounded-xl bg-zinc-200 dark:bg-zinc-800"></div>
                    {/* White Foreground Layer */}
                    <div className="relative p-5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm">
                        <div className="flex justify-between items-start mb-3">
                            <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Expenses</p>
                            <div className={cn(
                                "flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold",
                                analytics.expenseChange <= 0
                                    ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400"
                                    : "bg-rose-50 text-rose-600 dark:bg-rose-900/20 dark:text-rose-400"
                            )}>
                                {analytics.expenseChange <= 0 ? <TrendingDown size={10} /> : <TrendingUp size={10} />}
                                {analytics.expenseChange >= 0 ? '+' : ''}{analytics.expenseChange.toFixed(1)}%
                            </div>
                        </div>
                        <h3 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 tabular-nums tracking-tight">
                            {formatCurrency(analytics.totalExpenses)}
                        </h3>
                        <p className="text-xs text-zinc-500 mt-1">
                            <span className="text-rose-600 dark:text-rose-400 font-medium">{analytics.expenseRatio.toFixed(1)}%</span> of revenue
                        </p>
                    </div>
                </div>

                {/* Net Profit - Hero Card with Layered Design */}
                <div className="relative">
                    {/* Grey Background Layer */}
                    <div className="absolute inset-0 translate-x-1 translate-y-1 rounded-xl bg-zinc-200 dark:bg-zinc-800"></div>
                    {/* White Foreground Layer */}
                    <div className="relative p-5 rounded-xl bg-white dark:bg-zinc-900 border-2 border-zinc-900 dark:border-zinc-100 shadow-sm overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-5">
                            <DollarSign size={64} />
                        </div>
                        <div className="flex justify-between items-start mb-3">
                            <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Net Profit</p>
                            <span className={cn(
                                "px-2 py-0.5 rounded-full text-[10px] font-bold",
                                analytics.netProfit >= 0
                                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                                    : "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400"
                            )}>
                                {analytics.profitMargin.toFixed(1)}% margin
                            </span>
                        </div>
                        <h3 className={cn(
                            "text-2xl font-bold tabular-nums tracking-tight",
                            analytics.netProfit >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                        )}>
                            {analytics.netProfit < 0 ? '-' : ''}{formatCurrency(analytics.netProfit)}
                        </h3>
                        <p className="text-xs text-zinc-500 mt-1">Realized earnings · {config.label}</p>
                    </div>
                </div>

                {/* Est Tax - Layered Card */}
                <div className="relative">
                    {/* Grey Background Layer */}
                    <div className="absolute inset-0 translate-x-1 translate-y-1 rounded-xl bg-zinc-200 dark:bg-zinc-800"></div>
                    {/* White Foreground Layer */}
                    <div className="relative p-5 rounded-xl bg-zinc-50 dark:bg-zinc-900/50 border border-dashed border-zinc-300 dark:border-zinc-700">
                        <div className="flex justify-between items-start mb-3">
                            <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Est. Tax (20%)</p>
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                                Estimated
                            </span>
                        </div>
                        <h3 className="text-2xl font-bold text-zinc-600 dark:text-zinc-400 tabular-nums tracking-tight">
                            {formatCurrency(analytics.estimatedTax)}
                        </h3>
                        <p className="text-xs text-zinc-500 mt-1">Set aside for EOY filing</p>
                    </div>
                </div>
            </div>

            {/* ===== MAIN CONTENT GRID ===== */}
            <div className="grid grid-cols-12 gap-6">

                {/* Left Column: Charts */}
                <div className="col-span-12 lg:col-span-8 space-y-6">

                    {/* Financial Performance (Cashflow Style) */}
                    <div className="p-6 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h3 className="font-bold text-lg text-zinc-900 dark:text-zinc-50">Financial Performance</h3>
                                <p className="text-xs text-zinc-500 mt-0.5">Cashflow overview · {config.label}</p>
                            </div>
                            <div className="flex items-center gap-1 px-2 py-1 rounded bg-emerald-50 dark:bg-emerald-900/20">
                                <TrendingUp size={12} className="text-emerald-600 dark:text-emerald-400" />
                                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                                    {analytics.revenueChange >= 0 ? '+' : ''}{analytics.revenueChange.toFixed(0)}%
                                </span>
                            </div>
                        </div>

                        {/* Main Value */}
                        <div className="mb-6">
                            <h2 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50 tabular-nums">
                                {formatCurrency(analytics.netProfit)}
                            </h2>
                        </div>

                        <div className="h-[280px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={analytics.dailyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="cashflowGradient" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#60a5fa" stopOpacity={0.05} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4e4e7" opacity={0.3} />
                                    <XAxis
                                        dataKey="date"
                                        axisLine={false}
                                        tickLine={false}
                                        stroke="#a1a1aa"
                                        fontSize={11}
                                        tickMargin={12}
                                        minTickGap={40}
                                    />
                                    <YAxis
                                        axisLine={false}
                                        tickLine={false}
                                        stroke="#a1a1aa"
                                        fontSize={11}
                                        tickFormatter={v => v >= 1000 ? `$${(v / 1000).toFixed(0)}k` : `$${v}`}
                                    />
                                    <Tooltip
                                        content={({ active, payload }) => {
                                            if (active && payload && payload.length) {
                                                const data = payload[0].payload;
                                                return (
                                                    <div className="bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg shadow-lg p-3">
                                                        <p className="text-xs font-semibold text-zinc-500 mb-2">{data.date}</p>
                                                        <div className="space-y-1">
                                                            <div className="flex justify-between gap-4">
                                                                <span className="text-xs text-zinc-600 dark:text-zinc-400">Balance</span>
                                                                <span className="text-xs font-bold text-zinc-900 dark:text-zinc-50">{formatCurrency(data.profit)}</span>
                                                            </div>
                                                            <div className="flex justify-between gap-4">
                                                                <span className="text-xs text-zinc-600 dark:text-zinc-400">Inflows</span>
                                                                <span className="text-xs font-bold text-emerald-600">{formatCurrency(data.income)}</span>
                                                            </div>
                                                            <div className="flex justify-between gap-4">
                                                                <span className="text-xs text-zinc-600 dark:text-zinc-400">Outflows</span>
                                                                <span className="text-xs font-bold text-rose-600">{formatCurrency(data.expense)}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            }
                                            return null;
                                        }}
                                    />
                                    <Area
                                        type="natural"
                                        dataKey="profit"
                                        stroke="#60a5fa"
                                        strokeWidth={2.5}
                                        fill="url(#cashflowGradient)"
                                        dot={false}
                                        activeDot={{ r: 5, fill: "#60a5fa", stroke: "#fff", strokeWidth: 2 }}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Profit Margin Trend */}
                    <div className="p-6 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h3 className="font-bold text-lg text-zinc-900 dark:text-zinc-50">Profit Margin Trend</h3>
                                <p className="text-xs text-zinc-500 mt-0.5">Daily margin percentage · {config.label}</p>
                            </div>
                            <div className={cn(
                                "px-2 py-1 rounded-lg text-xs font-bold",
                                analytics.profitMargin >= 20
                                    ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400"
                                    : analytics.profitMargin >= 0
                                        ? "bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400"
                                        : "bg-rose-50 text-rose-600 dark:bg-rose-900/20 dark:text-rose-400"
                            )}>
                                Avg: {analytics.profitMargin.toFixed(1)}%
                            </div>
                        </div>
                        <div className="h-[160px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={analytics.marginData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4e4e7" opacity={0.5} />
                                    <XAxis dataKey="date" hide />
                                    <YAxis
                                        axisLine={false}
                                        tickLine={false}
                                        stroke="#a1a1aa"
                                        fontSize={11}
                                        tickFormatter={v => `${v.toFixed(0)}%`}
                                        domain={['dataMin - 10', 'dataMax + 10']}
                                    />
                                    <Tooltip
                                        contentStyle={{
                                            borderRadius: '8px',
                                            border: '1px solid #e4e4e7',
                                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
                                            padding: '8px 12px',
                                            fontSize: '12px',
                                        }}
                                        formatter={(v: any) => `${(v || 0).toFixed(1)}%`}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="margin"
                                        stroke="#f59e0b"
                                        strokeWidth={2}
                                        dot={false}
                                        activeDot={{ r: 4, stroke: '#f59e0b', strokeWidth: 2, fill: '#fff' }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                {/* Right Column: Insights + Categories */}
                <div className="col-span-12 lg:col-span-4 space-y-6">

                    {/* AI Insights Panel */}
                    {/* Key Insights Panel (Professional Design) */}
                    {/* Key Insights Panel (Professional Design) */}
                    {/* Key Insights Panel (Professional Design) with Toggle Logic */}
                    <div className="relative group">
                        {/* Breathing Glow Effect - Only if AI is Enabled */}
                        {isAiEnabled && (
                            <div className="absolute -inset-0.5 bg-gradient-to-r from-teal-500/20 to-emerald-500/20 rounded-xl blur opacity-75 animate-pulse group-hover:opacity-100 transition duration-1000 group-hover:duration-200" style={{ animationDuration: '3s' }}></div>
                        )}

                        <div className="relative p-6 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm flex flex-col h-full">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="font-semibold text-base text-zinc-900 dark:text-zinc-50 tracking-tight">Key Financial Insights</h3>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={toggleAi}
                                        className={cn(
                                            "w-8 h-4 rounded-full transition-colors relative",
                                            isAiEnabled ? "bg-emerald-500" : "bg-zinc-200 dark:bg-zinc-700"
                                        )}
                                        title={isAiEnabled ? "Disable AI Insights" : "Enable AI Insights"}
                                    >
                                        <div className={cn(
                                            "absolute top-0.5 left-0.5 w-3 h-3 rounded-full bg-white shadow-sm transition-transform",
                                            isAiEnabled ? "translate-x-4" : "translate-x-0"
                                        )} />
                                    </button>
                                </div>
                            </div>

                            {isAiEnabled ? (
                                <>
                                    <div className="flex-1 space-y-6">
                                        {analytics.insights.length > 0 ? (
                                            <>
                                                {/* Primary Insight - Dominant */}
                                                <div className="group">
                                                    <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                                                        {analytics.insights[0].category}
                                                    </h4>
                                                    <p className="text-xl md:text-2xl font-medium text-zinc-900 dark:text-zinc-50 leading-tight">
                                                        {analytics.insights[0].text}
                                                    </p>
                                                </div>

                                                {/* Secondary Insights - Quiet List */}
                                                {analytics.insights.slice(1).length > 0 && (
                                                    <div className="space-y-4 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                                                        {analytics.insights.slice(1).map((insight, i) => (
                                                            <div key={i} className="flex gap-3 items-start">
                                                                <div className="mt-1.5 h-1.5 w-1.5 rounded-full bg-zinc-300 dark:bg-zinc-700 shrink-0" />
                                                                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                                                                    <span className="font-medium text-zinc-900 dark:text-zinc-300 mr-1">{insight.category}:</span>
                                                                    {insight.text}
                                                                </p>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </>
                                        ) : (
                                            <p className="text-sm text-zinc-500 italic">Insufficient data to generate insights.</p>
                                        )}
                                    </div>

                                    <div className="mt-6 pt-4 border-t border-zinc-100 dark:border-zinc-800 flex justify-between items-center">
                                        <span className="text-xs text-muted-foreground">Updated automatically</span>
                                        <button
                                            onClick={() => setShowInsightPanel(true)}
                                            className="text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 flex items-center gap-1 transition-colors"
                                        >
                                            Explore analysis <ChevronRight size={12} />
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
                                    <div className="w-12 h-12 rounded-full bg-indigo-50 dark:bg-indigo-900/20 text-indigo-500 dark:text-indigo-400 flex items-center justify-center mb-3">
                                        <Sparkles size={24} />
                                    </div>
                                    <h4 className="font-medium text-zinc-900 dark:text-zinc-50 mb-1">AI Intelligence Inactive</h4>
                                    <p className="text-xs text-zinc-500 mb-4 max-w-[200px]">
                                        Activate to get real-time analysis, profit alerts, and strategic recommendations.
                                    </p>
                                    <button
                                        onClick={toggleAi}
                                        className="px-4 py-2 text-xs font-bold text-white bg-zinc-900 dark:bg-white dark:text-zinc-900 rounded-lg shadow hover:opacity-90 transition-opacity"
                                    >
                                        Activate Intelligence
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Category Breakdown */}
                    <div className="p-5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-50">Expense Breakdown</h3>
                            <span className="text-xs text-zinc-500">{config.label}</span>
                        </div>
                        <div className="space-y-3">
                            {analytics.categoryData.map((cat, i) => (
                                <div key={i} className="group">
                                    <div className="flex items-center justify-between mb-1">
                                        <div className="flex items-center gap-2">
                                            <div className="w-2.5 h-2.5 rounded" style={{ backgroundColor: cat.color }} />
                                            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300 truncate max-w-[120px]">{cat.name}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-[10px] text-zinc-400">{cat.percentage.toFixed(0)}%</span>
                                            <span className="text-xs font-bold text-zinc-900 dark:text-zinc-50 tabular-nums">{formatCurrency(cat.value)}</span>
                                        </div>
                                    </div>
                                    <div className="h-1.5 w-full bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                                        <div
                                            className="h-full rounded-full transition-all group-hover:opacity-80"
                                            style={{
                                                width: `${cat.percentage}%`,
                                                backgroundColor: cat.color
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800 flex justify-between items-center">
                            <span className="text-xs font-medium text-zinc-500">Total Expenses</span>
                            <span className="text-sm font-bold text-zinc-900 dark:text-zinc-50 tabular-nums">{formatCurrency(analytics.totalExpenses)}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* ===== LINKED ACCOUNTS ===== */}
            <div className="p-6 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-zinc-100 dark:bg-zinc-800">
                            <Wallet size={18} className="text-zinc-600 dark:text-zinc-400" />
                        </div>
                        <div>
                            <h3 className="font-bold text-lg text-zinc-900 dark:text-zinc-50">Linked Accounts</h3>
                            <p className="text-xs text-zinc-500">Connect your business bank for real-time data</p>
                        </div>
                    </div>
                    <button className="px-3 py-1.5 text-xs font-medium bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 rounded-lg hover:opacity-90 transition-opacity">
                        + Link Account
                    </button>
                </div>

                {savingsAccounts.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {savingsAccounts.map((acc, i) => (
                            <div key={acc.id || i} className="p-4 rounded-lg bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-100 dark:border-zinc-700 hover:border-zinc-300 dark:hover:border-zinc-600 transition-colors">
                                <div className="flex justify-between items-start mb-3">
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">{acc.account_type}</span>
                                    <ExternalLink size={12} className="text-zinc-400" />
                                </div>
                                <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400">{acc.bank_name}</p>
                                <p className="text-xl font-bold tabular-nums text-zinc-900 dark:text-zinc-50 mt-1">
                                    ${Number(acc.balance).toLocaleString()}
                                </p>
                                {acc.goal_amount > 0 && (
                                    <div className="mt-3">
                                        <div className="flex justify-between text-[10px] text-zinc-500 mb-1">
                                            <span>Savings goal</span>
                                            <span className="font-medium text-emerald-600">{Math.round((acc.balance / acc.goal_amount) * 100)}%</span>
                                        </div>
                                        <div className="h-1 w-full bg-zinc-200 dark:bg-zinc-700 rounded-full overflow-hidden">
                                            <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${Math.min(100, (acc.balance / acc.goal_amount) * 100)}%` }} />
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="py-8 text-center border-2 border-dashed border-zinc-200 dark:border-zinc-700 rounded-lg bg-zinc-50/50 dark:bg-zinc-800/30">
                        <div className="p-3 bg-zinc-100 dark:bg-zinc-800 rounded-full inline-flex mb-3">
                            <Server size={20} className="text-zinc-500" />
                        </div>
                        <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-50">No accounts linked yet</h4>
                        <p className="text-xs text-zinc-500 max-w-xs mx-auto mt-1 mb-3">
                            Link your business bank to track real-time liquidity and automatically sync transactions.
                        </p>
                        <button className="text-xs font-medium text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1 mx-auto">
                            Connect via Plaid <ArrowUpRight size={12} />
                        </button>
                    </div>
                )}
            </div>
            {/* Insight Panel */}
            <InsightPanel
                isOpen={showInsightPanel}
                onClose={() => setShowInsightPanel(false)}
                data={analytics}
            />
        </div>
    );
}
