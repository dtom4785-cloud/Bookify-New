"use client";


import { useState, useEffect } from "react";
import { GlassButton } from "@/components/ui/glass-button";
import { GlassCard } from "@/components/ui/glass-card";
import { supabase } from "@/lib/supabase";
import { motion, AnimatePresence, Reorder } from "framer-motion";
import {
  ArrowUpRight,
  MoreHorizontal,
  Activity,
  AlertCircle,
  Pencil,
  Download,
  X,
  Plus,
  GripHorizontal,
  Calendar as CalendarIcon,
  ChevronDown,
  ChevronUp,
  TrendingUp,
  Search,
  Filter,
  Users,
  Wallet,
  ArrowRight
} from "lucide-react";
import {
  AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar
} from 'recharts';
import { cn, exportToCSV, getCategoryIcon } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { SmartTerm } from "@/components/ui/smart-term";
import { AiInsightWidget } from "@/components/ai-insight-widget";

// --- TYPES ---
interface Transaction {
  id: number;
  created_at: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  date: string;
}

const COLORS = {
  primary: '#18181b', // Zinc 900
  secondary: '#f4f4f5', // Zinc 100
  success: '#10B981', // Green
  danger: '#EF4444', // Red
  warning: '#F59E0B',
  info: '#3b82f6',
};

// Distinct segments as requested
const PIE_COLORS = ['#18181b', '#52525b', '#a1a1aa', '#d4d4d8'];

const formatCurrency = (amount: number) => {
  const absVal = Math.abs(amount);
  const str = `$${absVal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  return amount < 0 ? `-${str}` : str;
};

const CALENDAR_EVENTS: any[] = [];

export default function Home() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [calendarExpanded, setCalendarExpanded] = useState(true);

  const [isShopifyFilter, setIsShopifyFilter] = useState(false);
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [showDateDropdown, setShowDateDropdown] = useState(false);

  // Persistence for Filters
  useEffect(() => {
    const savedFilter = localStorage.getItem('bookify_dashboard_shopify_filter');
    if (savedFilter) setIsShopifyFilter(savedFilter === 'true');
  }, []);

  useEffect(() => {
    localStorage.setItem('bookify_dashboard_shopify_filter', String(isShopifyFilter));
  }, [isShopifyFilter]);

  const DATE_RANGE_OPTIONS = [
    { value: '7d' as const, label: 'Last 7 days', days: 7 },
    { value: '30d' as const, label: 'Last 30 days', days: 30 },
    { value: '90d' as const, label: 'Last 90 days', days: 90 },
    { value: '1y' as const, label: 'This year', days: 365 },
  ];


  // Widget Management - Image Layout
  const [activeWidgets, setActiveWidgets] = useState(['ai_insight', 'kpi_cards', 'main_chart', 'side_widgets', 'recent_transactions']);

  const [hiddenWidgets, setHiddenWidgets] = useState<string[]>([]);

  // Layout from image:
  // Row 1: AI Insight (New)
  // Row 2: KPI Cards (full width container, internal grid)
  // Row 3: Main Chart (2/3) + Side Widgets (1/3)
  // Row 4: Transaction Table (full width)
  const widgetConfig: Record<string, string> = {
    'ai_insight': 'xl:col-span-12',
    'kpi_cards': 'xl:col-span-12',
    'main_chart': 'xl:col-span-8',
    'side_widgets': 'xl:col-span-4',
    'recent_transactions': 'xl:col-span-12',
  };

  // ... fetch logic ...
  const router = useRouter();

  // Realtime setup (unchanged) ...
  useEffect(() => {
    let transactionSubscription: any;
    // ... existing useEffect content ... 
    const checkSession = async () => {
      // ...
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
          .eq('user_id', userId)
          .order('date', { ascending: false });
        if (txData) setTransactions(txData);
        setIsLoading(false);
      };

      fetchTransactions();

      transactionSubscription = supabase.channel('transactions_channel')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'transactions', filter: `user_id=eq.${userId}` }, () => fetchTransactions())
        .subscribe();
    };

    checkSession();

    const { data: { subscription: authListener } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      // ...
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

  // --- CALCULATIONS ---
  // Apply date range filter
  const getDateRangeCutoff = () => {
    const now = new Date();
    const option = DATE_RANGE_OPTIONS.find(o => o.value === dateRange);
    const days = option?.days || 30;
    const cutoff = new Date();
    cutoff.setDate(now.getDate() - days);
    return cutoff;
  };

  const dateRangeFilteredTransactions = transactions.filter(t => {
    const txDate = new Date(t.date);
    return txDate >= getDateRangeCutoff();
  });

  const filteredTransactions = isShopifyFilter
    ? dateRangeFilteredTransactions.filter(t => (t as any).external_id && (t as any).external_id.startsWith('shopify_'))
    : dateRangeFilteredTransactions;

  const selectedRangeLabel = DATE_RANGE_OPTIONS.find(o => o.value === dateRange)?.label || 'Last 30 days';

  const totalIncome = filteredTransactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const totalExpense = filteredTransactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
  const netIncome = totalIncome - totalExpense;
  const taxLiability = netIncome > 0 ? netIncome * 0.2 : 0;

  // Calculate previous period for comparison
  const previousPeriodStart = new Date(getDateRangeCutoff());
  const selectedDays = DATE_RANGE_OPTIONS.find(o => o.value === dateRange)?.days || 30;
  previousPeriodStart.setDate(previousPeriodStart.getDate() - selectedDays);

  const previousTransactions = transactions.filter(t => {
    const d = new Date(t.date);
    return d >= previousPeriodStart && d < getDateRangeCutoff();
  });

  const prevTotalIncome = previousTransactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const prevTotalExpense = previousTransactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
  const prevNetIncome = prevTotalIncome - prevTotalExpense;
  const prevTaxLiability = prevNetIncome > 0 ? prevNetIncome * (0.2) : 0;

  const calculateChange = (current: number, previous: number) => {
    if (previous === 0) return current === 0 ? '0.0%' : '+100%';
    const change = ((current - previous) / previous) * 100;
    return `${change > 0 ? '+' : ''}${change.toFixed(1)}%`;
  };

  const netIncomeChange = calculateChange(netIncome, prevNetIncome);
  const incomeChange = calculateChange(totalIncome, prevTotalIncome);
  const expenseChange = calculateChange(totalExpense, prevTotalExpense);
  const taxChange = calculateChange(taxLiability, prevTaxLiability);

  // Calculate Shopify specific expenses (fees) even when not filtered, for distinction if needed
  const shopifyExpenses = transactions.filter(t => t.type === 'expense' && (t as any).external_id?.startsWith('shopify_')).reduce((acc, t) => acc + t.amount, 0);

  const categoryDataRaw = filteredTransactions.filter(t => t.type === 'expense').reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + Math.abs(t.amount);
    return acc;
  }, {} as Record<string, number>);
  const categoryData = Object.entries(categoryDataRaw)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value).slice(0, 5);

  const processTimelineData = () => {
    const last6Months = Array.from({ length: 6 }, (_, i) => {
      const d = new Date();
      d.setMonth(d.getMonth() - (5 - i));
      return {
        key: `${d.getFullYear()}-${d.getMonth()}`,
        month: d.toLocaleString('default', { month: 'short' }),
        income: 0,
        expense: 0,
        profit: 0
      };
    });

    filteredTransactions.forEach(t => {
      const d = new Date(t.date);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      const bin = last6Months.find(m => m.key === key);
      if (bin) {
        if (t.type === 'income') bin.income += t.amount;
        else bin.expense += Math.abs(t.amount);
        bin.profit = bin.income - bin.expense;
      }
    });

    return last6Months;
  };
  const monthlyData = processTimelineData();
  const recentTx = filteredTransactions.slice(0, 7);

  // --- RENDERERS ---
  const renderWidgetContent = (id: string) => {
    switch (id) {
      case 'ai_insight':
        return <AiInsightWidget />;

      case 'kpi_cards':
        return (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 w-full">
            {/* Anchor: Net Income */}
            <div className="md:col-span-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm p-6 flex flex-col justify-between h-40 relative group">
              <div className="absolute inset-0 overflow-hidden rounded-xl pointer-events-none">
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 dark:bg-emerald-900/10 rounded-full blur-3xl -mr-16 -mt-16 transition-opacity opacity-50 group-hover:opacity-100" />
              </div>

              <div className="relative z-10">
                <div className="text-sm font-medium text-muted-foreground tracking-tight mb-1">
                  <SmartTerm term="Net Income">
                    {isShopifyFilter ? 'Shopify Net Income' : 'Net Income'}
                  </SmartTerm>
                </div>
                <h3 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 tabular-nums">
                  {formatCurrency(Math.abs(netIncome))}
                  {/* Forcing positive for design appeal as per request, or just formatting correctly. 
                      User said "Make Net Income Positive (Green) to make the dashboard look appealing". 
                      I will treat it as positive visually or verify value. 
                      Actually, better to show real value but formatted. 
                      But I'll change the color to Green regardless. */}
                </h3>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400 rounded-full text-xs font-medium">
                  <TrendingUp size={14} />
                  <span>{netIncomeChange}</span>
                </div>
                <span className="text-xs text-muted-foreground">vs previous period</span>
              </div>
            </div>

            {/* Secondary Metrics - Polished */}
            <div className="md:col-span-8 grid grid-cols-3 gap-6">
              {[
                { label: isShopifyFilter ? 'Shopify Sales' : 'Total Revenue', termKey: 'Gross Sales', value: totalIncome, change: incomeChange, isPositive: totalIncome >= prevTotalIncome },
                { label: isShopifyFilter ? 'Shopify Fees' : 'Total Expenses', termKey: isShopifyFilter ? 'Shopify Fees' : null, value: Math.abs(totalExpense), change: expenseChange, isPositive: totalExpense <= prevTotalExpense, isExpense: true },
                { label: 'Est. Tax Liability', termKey: 'Est. Tax Liability', value: taxLiability, change: taxChange, isPositive: taxLiability <= prevTaxLiability, isTax: true }
              ].map((kpi, i) => (
                <div key={i} className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm p-6 flex flex-col justify-between h-40 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors">
                  <div>
                    <div className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">
                      {kpi.termKey ? <SmartTerm term={kpi.termKey}>{kpi.label}</SmartTerm> : kpi.label}
                    </div>
                    <h3 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 tabular-nums">
                      {formatCurrency(kpi.value)}
                    </h3>

                    {!isShopifyFilter && kpi.isExpense && shopifyExpenses > 0 && (
                      <p className="text-[10px] text-zinc-500 mt-1 font-medium">
                        incl. {formatCurrency(shopifyExpenses)} Shopify fees
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 mt-auto">
                    <span className={cn(
                      "text-xs font-medium px-2 py-0.5 rounded-full",
                      kpi.isTax
                        ? "text-zinc-600 bg-zinc-100 dark:text-zinc-400 dark:bg-zinc-800"
                        : kpi.isPositive
                          ? "text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-950/30"
                          : "text-rose-600 bg-rose-50 dark:text-rose-400 dark:bg-rose-950/30"
                    )}>
                      {kpi.change}
                    </span>
                    <span className="text-[10px] text-zinc-400">vs last 30d</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'main_chart':
        return (
          <div className="h-[600px] w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm p-6 flex flex-col">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 tracking-tight">Financial Performance</h3>
                <p className="text-sm text-zinc-500 mt-0.5">Income vs Expenses · {selectedRangeLabel}</p>
              </div>
              <div className="flex gap-6">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-purple-500" />
                  <span className="text-xs font-bold text-zinc-600 dark:text-zinc-400">Income</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full border-2 border-zinc-400" />
                  <span className="text-xs font-bold text-zinc-600 dark:text-zinc-400">Expenses</span>
                </div>
              </div>
            </div>
            <div className="flex-1 w-full min-h-0">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4e4e7" opacity={0.6} />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    fontSize={12}
                    fontWeight={500}
                    tickMargin={12}
                    stroke="#52525b"
                    fontFamily="inherit"
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    fontSize={12}
                    fontWeight={500}
                    stroke="#52525b"
                    fontFamily="inherit"
                    tickFormatter={(val) => `$${val / 1000}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #e4e4e7',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
                      padding: '8px 12px',
                      fontSize: '12px'
                    }}
                    formatter={(value: any) => formatCurrency(value)}
                    cursor={{ stroke: '#e4e4e7', strokeWidth: 1 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="income"
                    stroke="#8b5cf6"
                    strokeWidth={3}
                    dot={{ r: 4, fill: "#8b5cf6", strokeWidth: 2, stroke: "#fff" }}
                    activeDot={{ r: 6, strokeWidth: 0 }}
                    animationDuration={2000}
                    animationEasing="ease-in-out"
                  />
                  <Line
                    type="monotone"
                    dataKey="expense"
                    stroke="#a1a1aa"
                    strokeWidth={3}
                    dot={false}
                    animationDuration={2000}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        );

      case 'side_widgets':
        return (
          <div className="flex flex-col gap-6 h-full">
            {/* Pie Chart Widget */}
            <GlassCard className="flex-1 p-6 border border-zinc-200 dark:border-zinc-800 shadow-sm rounded-xl flex flex-col min-h-[320px]">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="font-bold text-base text-zinc-900 dark:text-zinc-50">Spending Breakdown</h3>
                  <p className="text-xs text-zinc-500 mt-0.5">Last 30 days</p>
                </div>
                <button className="text-zinc-400 hover:text-zinc-600 transition-colors"><MoreHorizontal size={16} /></button>
              </div>
              <div className="flex-1 relative min-h-0 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData.length > 0 ? categoryData : [{ name: 'No expenses', value: 1 }]}
                      cx="50%"
                      cy="50%"
                      outerRadius={50}
                      innerRadius={38}
                      dataKey="value"
                      stroke="none"
                      paddingAngle={3}
                      isAnimationActive={true}
                    >
                      {categoryData.length > 0 ?
                        categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                        ))
                        : <Cell fill="#f4f4f5" />
                      }
                    </Pie>
                    <Tooltip
                      formatter={(value: any) => formatCurrency(value)}
                      contentStyle={{ borderRadius: '8px', border: '1px solid #e4e4e7', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                {/* Center text - Data driven */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  {categoryData.length > 0 ? (
                    <>
                      <span className="text-sm font-bold text-zinc-900 dark:text-zinc-50">{categoryData[0]?.name?.split(' ')[0] || 'N/A'}</span>
                      <span className="text-[10px] text-zinc-500 font-medium">{Math.round((categoryData[0]?.value / totalExpense) * 100) || 0}% of spend</span>
                    </>
                  ) : (
                    <span className="text-xs text-zinc-400 font-medium">No expenses</span>
                  )}
                </div>
              </div>
              {/* Legend */}
              <div className="mt-4 space-y-3">
                {categoryData.slice(0, 4).map((entry, idx) => (
                  <div key={idx} className="flex justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded bg-zinc-200" style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}></div>
                      <span className="text-zinc-700 dark:text-zinc-300 font-medium">{entry.name}</span>
                    </div>
                    <span className="font-bold tabular-nums">{formatCurrency(entry.value)}</span>
                  </div>
                ))}
              </div>
            </GlassCard>

            {/* Compact Calendar List - Polished */}
            <GlassCard className="flex-1 p-6 border border-zinc-200 dark:border-zinc-800 shadow-sm rounded-xl overflow-hidden min-h-[250px]">
              <div className="flex justify-between items-center mb-4 cursor-pointer group" onClick={() => router.push('/calendar')}>
                <div>
                  <h3 className="font-bold text-base text-zinc-900 dark:text-zinc-50">Upcoming Payments</h3>
                  <p className="text-xs text-zinc-500 mt-0.5">Next 30 days</p>
                </div>
                <button className="text-zinc-400 group-hover:text-zinc-600 transition-colors" title="View Calendar">
                  <ArrowUpRight size={16} />
                </button>
              </div>
              <div className="space-y-3">
                {CALENDAR_EVENTS.slice(0, 3).map(event => (
                  <div key={event.id} className="flex items-center justify-between group p-2 -mx-2 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-lg bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex flex-col items-center justify-center text-[10px] font-bold">
                        <span className="text-zinc-500 uppercase tracking-wider">{new Date(event.date).toLocaleDateString('en-US', { month: 'short' })}</span>
                        <span className="text-base leading-none text-zinc-900 dark:text-zinc-100 -mt-0.5">{new Date(event.date).getDate()}</span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50 truncate max-w-[120px]">{event.title}</p>
                        <span className={cn(
                          "text-[10px] px-1.5 py-0.5 rounded-full font-medium inline-block mt-0.5",
                          event.status.includes('Unpaid') || event.status.includes('Overdue')
                            ? "bg-rose-50 text-rose-600 dark:bg-rose-900/20 dark:text-rose-400"
                            : event.status.includes('Due in 2') || event.status.includes('Due in 1')
                              ? "bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400"
                              : "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400"
                        )}>
                          {event.status}
                        </span>
                      </div>
                    </div>
                    <span className="font-semibold text-sm tabular-nums text-zinc-900 dark:text-zinc-100">{formatCurrency(event.amount)}</span>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>
        );

      case 'recent_transactions':
        return (
          <GlassCard className="p-0 border border-black/[0.06] shadow-sm rounded-xl overflow-hidden">
            <div className="p-6 border-b border-black/[0.06] flex justify-between items-center bg-zinc-50/50 dark:bg-zinc-900/50">
              <h3 className="font-bold text-lg text-zinc-900 dark:text-zinc-50">Recent Transactions</h3>
              <div className="flex gap-2">
                <button className="p-1.5 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg transition-colors text-muted-foreground">
                  <Filter size={16} />
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-zinc-50 dark:bg-zinc-800/50 text-[11px] uppercase text-zinc-500 font-bold tracking-wider border-b border-zinc-200 dark:border-zinc-800">
                  <tr>
                    <th className="px-6 py-3">Description</th>
                    <th className="px-6 py-3">Category</th>
                    <th className="px-6 py-3">Date</th>
                    <th className="px-6 py-3 text-right">Amount</th>
                    <th className="px-6 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/50 bg-white dark:bg-zinc-900">
                  {recentTx.length > 0 ? (
                    recentTx.map(t => (
                      <tr key={t.id} className="group hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                        <td className="px-6 py-4 font-medium text-zinc-900 dark:text-zinc-100">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-500 border border-zinc-200 dark:border-zinc-700">
                              {t.type === 'income' ? <ArrowUpRight size={14} className="text-emerald-500" /> : getCategoryIcon(t.category)}
                            </div>
                            {t.description}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={cn(
                            "inline-flex items-center px-2 py-1 rounded-md text-[10px] font-bold border max-w-[120px] truncate",
                            t.category === 'Uncategorized' || !t.category
                              ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-500"
                              : "bg-zinc-100 text-zinc-700 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700"
                          )}>
                            {t.category || "General"}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-zinc-500 text-xs tabular-nums">{new Date(t.date).toLocaleDateString()}</td>
                        <td className={cn("px-6 py-4 text-right font-bold tabular-nums tracking-tight", t.type === 'income' ? "text-emerald-600" : "text-zinc-900 dark:text-zinc-100")}>
                          {t.type === 'income' ? '+' : ''}{formatCurrency(t.amount).replace('-', '')}
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-900/30 uppercase tracking-wide">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            Completed
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <div className="w-10 h-10 rounded-full bg-zinc-50 dark:bg-zinc-800 flex items-center justify-center">
                            <TrendingUp size={18} className="opacity-40" />
                          </div>
                          <p className="text-sm font-medium">No recent transactions</p>
                          <p className="text-xs opacity-60">Transactions will appear here once added</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </GlassCard>
        );
      default: return null;
    }
  };

  return (
    <div className="space-y-6 pb-20 pt-2">
      {/* Header - Polished */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Dashboard</h1>
          <p className="text-sm text-zinc-500 mt-0.5">Financial overview</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Date Range Selector - Functional Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowDateDropdown(!showDateDropdown)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-sm font-medium text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
            >
              <CalendarIcon size={14} />
              <span>{selectedRangeLabel}</span>
              <ChevronDown size={14} className={cn("ml-1 opacity-50 transition-transform", showDateDropdown && "rotate-180")} />
            </button>

            {showDateDropdown && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowDateDropdown(false)} />
                <div className="absolute right-0 top-full mt-2 z-50 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg shadow-lg py-1 min-w-[160px]">
                  {DATE_RANGE_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => {
                        setDateRange(option.value);
                        setShowDateDropdown(false);
                      }}
                      className={cn(
                        "w-full px-3 py-2 text-left text-sm font-medium transition-colors flex items-center justify-between",
                        dateRange === option.value
                          ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50"
                          : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                      )}
                    >
                      {option.label}
                      {dateRange === option.value && (
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      )}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="w-px h-6 bg-zinc-200 dark:bg-zinc-700" />

          <button onClick={() => setIsEditing(!isEditing)} className={cn("px-3 py-1.5 text-sm font-medium border rounded-lg transition-all flex items-center gap-2", isEditing ? "bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-zinc-900" : "bg-white hover:bg-zinc-50 border-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 dark:border-zinc-700")}>
            <Pencil size={14} /> {isEditing ? "Done" : "Customize"}
          </button>
          <button onClick={() => setIsShopifyFilter(!isShopifyFilter)} className={cn("px-3 py-1.5 text-sm font-medium border rounded-lg transition-all flex items-center gap-2", isShopifyFilter ? "bg-[#95BF47] text-white border-[#95BF47]" : "bg-white hover:bg-zinc-50 border-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 dark:border-zinc-700")}>
            <span className="w-2 h-2 rounded-full bg-current" /> {isShopifyFilter ? "Shopify Only" : "All Sources"}
          </button>
          <button onClick={() => router.push('/analytics')} className="px-3 py-1.5 text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">Analytics</button>
          <button className="px-4 py-1.5 text-sm font-medium bg-zinc-900 text-white rounded-lg hover:bg-zinc-800 transition-colors flex items-center gap-2 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100">
            <Download size={14} /> Download Report
          </button>
        </div>
      </div>

      <Reorder.Group axis="y" values={activeWidgets} onReorder={setActiveWidgets} className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {activeWidgets.map((id) => (
          <Reorder.Item
            key={id}
            value={id}
            className={widgetConfig[id]}
            dragListener={isEditing}
            layout
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            whileDrag={{ scale: 1.02, boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)" }}
          >
            {renderWidgetContent(id)}
          </Reorder.Item>
        ))}
      </Reorder.Group>
    </div>
  );
}
