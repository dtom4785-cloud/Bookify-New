"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import {
    ArrowLeft, CheckCircle, RefreshCw, AlertTriangle,
    ExternalLink, Sparkles, Activity, ShieldCheck,
    Clock, AlertCircle, ChevronRight, Settings2,
    DollarSign, Package, Globe, MapPin, Trash2,
    TrendingUp, Users, ShoppingBag, CreditCard, BarChart2
} from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import {
    AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend
} from 'recharts';

// --- COMPONENTS ---
const Card = ({ children, className }: { children: React.ReactNode; className?: string }) => (
    <div className={cn("bg-white border border-zinc-200 rounded-xl shadow-sm overflow-hidden", className)}>
        {children}
    </div>
);

const Badge = ({ children, className, variant = 'neutral' }: { children: React.ReactNode; className?: string; variant?: 'success' | 'warning' | 'error' | 'neutral' | 'brand' }) => {
    const variants = {
        success: "bg-emerald-50 text-emerald-700 border-emerald-100",
        warning: "bg-amber-50 text-amber-700 border-amber-100",
        error: "bg-rose-50 text-rose-700 border-rose-100",
        neutral: "bg-zinc-100 text-zinc-700 border-zinc-200",
        brand: "bg-indigo-50 text-indigo-700 border-indigo-100"
    };
    return (
        <span className={cn("px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider border", variants[variant], className)}>
            {children}
        </span>
    );
};

const SectionHeader = ({ title, subtitle }: { title: string, subtitle?: string }) => (
    <div className="mb-4">
        <h3 className="text-base font-semibold text-zinc-900">{title}</h3>
        {subtitle && <p className="text-sm text-zinc-500">{subtitle}</p>}
    </div>
);

const StatSmall = ({ label, value, trend, trendDir }: { label: string, value: string, trend?: string, trendDir?: 'up' | 'down' }) => (
    <Card className="p-4">
        <p className="text-xs text-zinc-500 font-medium uppercase tracking-wider">{label}</p>
        <p className="text-2xl font-bold text-zinc-900 mt-1">{value}</p>
        {trend && (
            <p className={cn("text-xs font-medium mt-1", trendDir === 'down' ? "text-rose-600" : "text-emerald-600")}>
                {trend}
            </p>
        )}
    </Card>
);

const Toggle = ({ checked, onChange }: { checked: boolean, onChange: (v: boolean) => void }) => (
    <button
        onClick={() => onChange(!checked)}
        className={cn("w-10 h-5 rounded-full transition-colors relative", checked ? "bg-indigo-600" : "bg-zinc-200")}
    >
        <div className={cn("w-3.5 h-3.5 bg-white rounded-full shadow-sm absolute top-0.5 transition-all", checked ? "left-[22px]" : "left-[4px]")} />
    </button>
);

export default function ShopifySettingsPage() {
    const router = useRouter();
    const [shopDomain, setShopDomain] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [store, setStore] = useState<any>(null);
    const [syncing, setSyncing] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
    const [aiActive, setAiActive] = useState(true);
    const [nexusStates, setNexusStates] = useState<any[]>([]);

    // Analytics State
    const [analytics, setAnalytics] = useState<any>(null);
    const [isLoadingAnalytics, setIsLoadingAnalytics] = useState(false);

    // UI State for Connect Form
    const [isInputFocused, setIsInputFocused] = useState(false);

    useEffect(() => {
        fetchAllSettings();
    }, []);

    useEffect(() => {
        if (store) {
            fetchAnalytics();
        }
    }, [store]);

    const fetchAllSettings = async () => {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
            router.replace('/login');
            return;
        }

        // Fetch store
        const { data: storeData } = await supabase
            .from('shopify_stores')
            .select('*')
            .eq('is_active', true)
            .single();
        if (storeData) setStore(storeData);

        const mockNexus = [
            { state: 'California', sales: 450000, threshold: 500000 },
            { state: 'New York', sales: 210000, threshold: 500000 },
            { state: 'Florida', sales: 40000, threshold: 100000 }
        ];
        setNexusStates(mockNexus);
    };

    const fetchAnalytics = async () => {
        setIsLoadingAnalytics(true);
        try {
            const res = await fetch('/api/analytics/shopify');
            if (res.ok) {
                const data = await res.json();
                setAnalytics(data);
            }
        } catch (err) {
            console.error("Failed to fetch analytics", err);
        } finally {
            setIsLoadingAnalytics(false);
        }
    };

    const handleConnect = async () => {
        if (!shopDomain) {
            setMessage({ type: 'error', text: 'Please enter your shop domain' });
            return;
        }
        setIsLoading(true);
        setMessage(null);
        try {
            const cleanDomain = shopDomain.replace('https://', '').replace(/\/$/, '');
            const res = await fetch(`/api/shopify/connect?shop=${encodeURIComponent(cleanDomain)}`);
            const data = await res.json();
            if (data.url) {
                window.location.href = data.url;
            } else {
                throw new Error(data.error || 'Failed to initiate connection');
            }
        } catch (error: any) {
            setMessage({ type: 'error', text: error.message });
            setIsLoading(false);
        }
    };

    const handleSync = async () => {
        if (!store) return;
        setSyncing(true);
        setMessage(null);
        try {
            const res = await fetch('/api/shopify/sync', { method: 'POST' });
            if (res.ok) {
                const stats = await res.json();
                setMessage({ type: 'success', text: `Sync complete. Imported ${stats.orders} orders.` });
                fetchAnalytics(); // Refresh data
            } else {
                throw new Error('Sync failed');
            }
        } catch (error: any) {
            setMessage({ type: 'error', text: error.message });
        } finally {
            setSyncing(false);
        }
    };

    const handleDisconnect = async () => {
        if (!confirm("Are you sure you want to disconnect? This will stop data syncing.")) return;

        try {
            const { error } = await supabase
                .from('shopify_stores')
                .update({ is_active: false })
                .eq('id', store.id);

            if (error) throw error;

            setStore(null);
            setAnalytics(null);
            setMessage({ type: 'success', text: 'Store disconnected.' });
        } catch (error: any) {
            setMessage({ type: 'error', text: 'Failed to disconnect: ' + error.message });
        }
    };

    // --- DERIVED DATA FOR UI ---
    const grossSales = analytics?.gross_sales || 0;
    const ordersCount = analytics?.orders_count || 0;
    const avgOrderValue = analytics?.avg_order_value || 0;
    const fees = analytics?.fees || 0;
    const netSales = grossSales - fees;

    // Re-construct breakdown list
    const breakdownList = [
        { label: "Gross Sales", value: grossSales },
        { label: "Discounts", value: 0 }, // Not tracked yet in minimal sync
        { label: "Returns", value: 0 }, // Not tracked yet
        { label: "Net Sales", value: netSales, isTotal: true },
        { label: "Shipping", value: 0 },
        { label: "Total Fees", value: -fees },
        { label: "Real Profit", value: netSales, isTotal: true, highlight: true }
    ];

    // Placeholder data for Traffic which we don't sync yet
    const sessionsPlaceholder = [
        { time: '12AM', sessions: 0 }, { time: '6AM', sessions: 0 },
        { time: '12PM', sessions: 0 }, { time: '6PM', sessions: 0 }
    ];

    // Default Disconnected State
    if (!store && !isLoading) {
        return (
            <div className="min-h-screen bg-zinc-50/50 flex flex-col items-center justify-center p-4">

                <div className="relative w-full max-w-[480px]">
                    {/* Soft Ambient Glow (Pastel/Diffuse) */}
                    <div
                        className={cn(
                            "absolute -inset-4 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-3xl opacity-20 transition-all duration-1000",
                            isInputFocused ? "opacity-50 blur-[80px] -inset-8" : "blur-[60px]"
                        )}
                        style={{ zIndex: 0 }}
                    />
                    {/* Inner tighter glow for definition */}
                    <div
                        className={cn(
                            "absolute -inset-[1px] bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 rounded-xl opacity-40 blur-md transition-all duration-500",
                            isInputFocused ? "opacity-80" : "opacity-0"
                        )}
                        style={{ zIndex: 0 }}
                    />

                    <div className="relative bg-white shadow-2xl rounded-xl overflow-hidden z-10">
                        <div className="p-8">
                            {/* Header: Logo & Context */}
                            {/* Header: Logo & Context */}
                            <div className="flex flex-col items-center gap-5 mb-6 text-center">
                                <div className="w-24 h-24 flex items-center justify-center">
                                    <img
                                        src="https://ik.imagekit.io/o4knhlrim/image-removebg-preview%20(3).png?updatedAt=1769114897369"
                                        alt="Shopify"
                                        className="w-full h-full object-contain"
                                    />
                                </div>
                                <div>
                                    <h1 className="text-2xl font-bold text-zinc-900 tracking-tight">Connect Shopify</h1>
                                </div>
                            </div>

                            {/* Description */}
                            <p className="text-sm text-zinc-500 leading-relaxed mb-8 text-center px-4">
                                Sync orders, calculate COGS, and monitor tax nexus. You will be redirected to Shopify to approve securely.
                            </p>

                            {/* Form */}
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-zinc-700 uppercase tracking-wider">Store Domain</label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            value={shopDomain}
                                            onChange={e => setShopDomain(e.target.value)}
                                            onFocus={() => setIsInputFocused(true)}
                                            onBlur={() => setIsInputFocused(false)}
                                            placeholder="your-store.myshopify.com"
                                            className="w-full bg-white border border-zinc-300 rounded-lg pl-4 pr-10 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-zinc-400 font-medium"
                                            onKeyDown={(e) => e.key === 'Enter' && handleConnect()}
                                            autoFocus
                                        />
                                        <div className="absolute right-3 top-3 text-zinc-400 pointer-events-none">
                                            <Globe size={18} />
                                        </div>
                                    </div>
                                    <p className="text-xs text-zinc-500">
                                        Use the <span className="font-mono text-zinc-600 bg-zinc-100 px-1 rounded">.myshopify.com</span> address from your admin URL.
                                    </p>
                                </div>

                                <button
                                    onClick={handleConnect}
                                    disabled={isLoading}
                                    className="w-full bg-[#4F46E5] hover:bg-[#4338CA] text-white font-semibold py-3 rounded-lg shadow-sm transition-all text-sm flex items-center justify-center gap-2"
                                >
                                    {isLoading ? (
                                        <>
                                            <RefreshCw size={16} className="animate-spin" /> Connecting...
                                        </>
                                    ) : (
                                        <>
                                            Connect Store <ArrowLeft size={16} className="rotate-180" />
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Trust Footer */}
                        <div className="bg-zinc-50 border-t border-zinc-100 px-8 py-4 flex items-center gap-3">
                            <ShieldCheck size={14} className="text-emerald-600" />
                            <p className="text-xs text-zinc-500 font-medium">Read-only access. Bookify never sees your password.</p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // CONNECTED DASHBOARD
    return (
        <div className="min-h-screen bg-zinc-50 font-sans">

            {/* 1. TOP NAV / HEADER */}
            <div className="bg-white border-b border-zinc-200 sticky top-0 z-30 shadow-sm">
                <div className="w-full px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button onClick={() => router.back()} className="p-2 hover:bg-zinc-100 rounded-full text-zinc-400 hover:text-zinc-600 transition-colors">
                            <ArrowLeft size={18} />
                        </button>
                        <div>
                            <h1 className="text-sm font-semibold text-zinc-900">Shopify Integration</h1>
                            <p className="text-xs text-zinc-500">Financial Mission Control</p>
                        </div>
                    </div>

                    {/* Health Status in Header - Apple-style */}
                    <div className="flex items-center gap-6 text-sm tracking-tight">
                        <div className="flex items-center gap-2.5">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]" />
                            <span className="font-semibold text-zinc-900">Connected</span>
                        </div>
                        <div className="h-4 w-px bg-zinc-200" />
                        <a
                            href={`https://${store?.shop_domain}/admin`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-zinc-600 font-medium hover:text-blue-600 hover:underline transition-colors cursor-pointer"
                        >
                            {store?.shop_domain}
                        </a>
                        <div className="h-4 w-px bg-zinc-200" />
                        <div className="flex items-center gap-1.5 text-zinc-500">
                            <Clock size={13} />
                            <span className="font-medium">Synced {store?.last_sync_at ? 'recently' : 'never'}</span>
                        </div>
                        {/* Disconnect Button */}
                        <button onClick={handleDisconnect} className="text-zinc-400 hover:text-rose-600 transition-colors" title="Disconnect">
                            <Trash2 size={16} />
                        </button>
                    </div>
                </div>
            </div>

            {/* 2. FULL WIDTH GRID */}
            <div className="w-full p-6">
                <div className="grid grid-cols-12 gap-6">

                    {/* LEFT COLUMN: CONTROLS & RISKS (30% approx - 4 cols) */}
                    <div className="col-span-12 lg:col-span-4 space-y-6">

                        {/* A. Integration Controls */}
                        <Card className="p-5">
                            <div className="flex justify-between items-start mb-4">
                                <div className="w-20 h-20 flex items-center justify-center">
                                    <img
                                        src="https://ik.imagekit.io/o4knhlrim/image-removebg-preview%20(3).png?updatedAt=1769114897369"
                                        alt="Shopify"
                                        className="w-full h-full object-contain"
                                    />
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={handleSync} disabled={syncing} className="bg-zinc-900 text-white hover:bg-zinc-800 px-3 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-2 disabled:opacity-50">
                                        <RefreshCw size={12} className={syncing ? "animate-spin" : ""} /> Sync
                                    </button>
                                </div>
                            </div>
                            <h3 className="font-semibold text-zinc-900 text-lg tracking-tight">{store?.shop_domain || 'Shopify Store'}</h3>

                            <div className="mt-5 space-y-2">
                                <div className="flex justify-between text-sm py-2 border-b border-zinc-100">
                                    <span className="text-zinc-500">Orders Imported</span>
                                    <span className="font-semibold text-zinc-900 tabular-nums">{ordersCount.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between text-sm py-2">
                                    <span className="text-zinc-500">Fees Tracked</span>
                                    <span className="font-semibold text-zinc-900 tabular-nums">£{fees.toLocaleString()}</span>
                                </div>
                            </div>
                        </Card>

                        {/* REMOVED: AI Accountant & Nexus Risks as requested */}

                        {/* D. Landed COGS */}
                        <Card className="p-5">
                            <h4 className="font-bold text-sm text-zinc-900 mb-3 flex items-center gap-2">
                                <Package size={16} className="text-zinc-400" /> Landed Costs
                            </h4>
                            <div className="flex justify-between items-end mb-4">
                                <div>
                                    <p className="text-xs text-zinc-500">Est. Markup</p>
                                    <p className="text-2xl font-bold text-zinc-900">0.0%</p>
                                </div>
                                <Activity size={20} className="text-emerald-500 mb-1" />
                            </div>
                            <div className="space-y-1 text-xs text-zinc-500">
                                <p>Shipping: <span className="text-zinc-900 font-medium">5.0%</span></p>
                                <p>Duties: <span className="text-zinc-900 font-medium">2.5%</span></p>
                            </div>
                        </Card>
                    </div>

                    {/* RIGHT COLUMN: EXPERT ANALYTICS (70% approx - 8 cols) */}
                    <div className="col-span-12 lg:col-span-8 space-y-6">
                        <div className="flex items-center gap-2 mb-2">
                            <BarChart2 size={18} className="text-zinc-400" />
                            <h2 className="text-lg font-bold text-zinc-900">Financial Reports {isLoadingAnalytics && <span className="text-xs font-normal text-zinc-400">(Updating...)</span>}</h2>
                        </div>

                        {/* 1. KEY METRICS GRID */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                            <StatSmall label="Gross Sales" value={`£${grossSales.toLocaleString()}`} trend={grossSales > 0 ? "+100%" : "0%"} />
                            <StatSmall label="Orders" value={ordersCount.toLocaleString()} trend={ordersCount > 0 ? "+100%" : "0%"} />
                            <StatSmall label="Fees" value={`£${fees.toLocaleString()}`} trend="Tracked" trendDir="down" />
                            <StatSmall label="Avg Order Value" value={`£${avgOrderValue.toFixed(2)}`} trend="Real-time" />
                        </div>

                        {/* 2. MAIN CHARTS GRID */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Total Sales Area Chart */}
                            <Card className="p-6 h-[300px] flex flex-col">
                                <h3 className="font-bold text-sm text-zinc-900 mb-4">Total Sales (Daily Activity)</h3>
                                <div className="flex-1 min-h-0">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={analytics?.sales_over_time || []}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                                            <XAxis dataKey="time" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                                            <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                                            <Tooltip formatter={(value: any) => [`£${Number(value || 0).toLocaleString()}`, 'Sales']} />
                                            <Area type="monotone" dataKey="sales" stroke="#4F46E5" fill="#EEF2FF" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </Card>

                            {/* Sessions Bar Chart (MOCKED/EMPTY for now) */}
                            <Card className="p-6 h-[300px] flex flex-col relative">
                                <div className="absolute top-4 right-4 z-10">
                                    <Badge variant="neutral">Not Synced</Badge>
                                </div>
                                <h3 className="font-bold text-sm text-zinc-900 mb-4">Traffic (Coming Soon)</h3>
                                <div className="flex-1 min-h-0 opacity-30 grayscale">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={sessionsPlaceholder}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                                            <XAxis dataKey="time" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                                            <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                                            <Bar dataKey="sessions" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <p className="text-xs text-zinc-500 font-medium bg-white/80 px-3 py-1 rounded-full border border-zinc-200 backdrop-blur-sm">
                                        Traffic analytics requires additional permissions
                                    </p>
                                </div>
                            </Card>
                        </div>

                        {/* 3. SALES BREAKDOWN TABLE */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <Card className="p-0 overflow-hidden">
                                <div className="p-4 border-b border-zinc-100 bg-zinc-50/50">
                                    <h3 className="font-bold text-sm text-zinc-900">Financial Breakdown</h3>
                                </div>
                                <div className="divide-y divide-zinc-100">
                                    {breakdownList.map((item, i) => (
                                        <div key={i} className={cn("flex justify-between px-6 py-3 text-sm", item.highlight ? "bg-zinc-50 font-bold" : "")}>
                                            <span className="text-zinc-500">{item.label}</span>
                                            <span className="font-mono">{item.value < 0 ? '-' : ''}£{Math.abs(item.value).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                        </div>
                                    ))}
                                </div>
                            </Card>

                            <Card className="p-6">
                                <h3 className="font-bold text-sm text-zinc-900 mb-4 opacity-50">Sales by Channel (Estimates)</h3>
                                <div className="flex items-center justify-center h-48 text-sm text-zinc-400">
                                    No channel data available
                                </div>
                            </Card>
                        </div>

                    </div>
                </div>
            </div>

            {/* MESSAGE OVERLAY */}
            {message && (
                <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-4 fade-in duration-300">
                    <div className={cn(
                        "px-4 py-3 rounded-lg shadow-xl border flex items-center gap-3 text-sm font-medium",
                        message.type === 'success' ? "bg-white border-emerald-100 text-emerald-700" : "bg-white border-rose-100 text-rose-700"
                    )}>
                        {message.type === 'success' ? <CheckCircle size={16} className="text-emerald-500" /> : <AlertTriangle size={16} className="text-rose-500" />}
                        {message.text}
                    </div>
                </div>
            )}
        </div>
    );
}
