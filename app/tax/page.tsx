"use client";

import { GlassButton } from "@/components/ui/glass-button";
import { Download, Settings, ChevronRight, AlertCircle, CheckCircle2, Clock } from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

export default function TaxPage() {
    const router = useRouter();

    // Data state initialized to zero as requested until user input
    const liabilityData = {
        total: 0.00,
        vat: 0.00,
        income: 0.00,
        saved: 0.00,
        deadline: new Date('2026-01-31'),
        daysLeft: 8
    };

    const monthlyAccrualData = [
        { month: 'Jan', salesTax: 0, incomeTax: 0 },
        { month: 'Feb', salesTax: 0, incomeTax: 0 },
        { month: 'Mar', salesTax: 0, incomeTax: 0 },
        { month: 'Apr', salesTax: 0, incomeTax: 0 },
        { month: 'May', salesTax: 0, incomeTax: 0 },
    ];

    const jurisdictions: any[] = [
        // { country: 'US', nexus: 'Nexus: NY', amount: 0, flag: '🇺🇸' },
        // { country: 'UK', nexus: 'VAT Registered', amount: 0, flag: '🇬🇧' },
    ];

    const filingHistory: any[] = [];

    const progress = 0;

    return (
        <div className="flex flex-col w-full min-h-screen bg-zinc-50 dark:bg-zinc-950 p-8 space-y-8 text-zinc-900 dark:text-zinc-50 font-sans">
            {/* 1. Header & Actions */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-gray-200 dark:border-zinc-800 pb-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Tax & VAT Center</h1>
                    <p className="text-sm text-zinc-500 mt-1">Automated liability tracking for Shopify Sales & Expenses</p>
                </div>
                <div className="flex gap-3">
                    <button className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors shadow-sm">
                        <Settings size={16} /> Settings
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 bg-black text-white dark:bg-white dark:text-black rounded-lg text-sm font-medium hover:opacity-90 transition-opacity shadow-sm">
                        <Download size={16} /> Export Tax Pack
                    </button>
                </div>
            </div>

            {/* 2. Hero Section (The Liability Deck) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Card 1: Total Liability */}
                <div className="p-6 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl shadow-[0_2px_4px_rgba(0,0,0,0.02)] flex flex-col justify-between">
                    <div>
                        <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Current Liability (FY 2026)</p>
                        <h3 className="text-4xl font-semibold tracking-tighter tabular-nums text-zinc-900 dark:text-zinc-50">
                            ${liabilityData.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </h3>
                    </div>
                    <div className="mt-4 pt-4 border-t border-gray-100 dark:border-zinc-800 text-xs text-zinc-500 flex gap-4">
                        <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-teal-500"></div> VAT: ${liabilityData.vat.toLocaleString()}</span>
                        <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-zinc-400"></div> Income: ${liabilityData.income.toLocaleString()}</span>
                    </div>
                </div>

                {/* Card 2: Set Aside (The Solution) */}
                <div className="p-6 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl shadow-[0_2px_4px_rgba(0,0,0,0.02)] flex flex-col justify-between">
                    <div>
                        <div className="flex justify-between items-start mb-2">
                            <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Set Aside in Bookify</p>
                            <CheckCircle2 size={16} className={progress > 80 ? "text-emerald-500" : "text-amber-500"} />
                        </div>

                        <h3 className={cn("text-4xl font-semibold tracking-tighter tabular-nums", progress > 80 ? "text-emerald-600 dark:text-emerald-500" : "text-amber-600")}>
                            ${liabilityData.saved.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </h3>
                    </div>
                    <div className="mt-4">
                        <div className="flex justify-between text-xs font-medium mb-1.5">
                            <span className="text-zinc-500">Savings Target</span>
                            <span className={progress > 80 ? "text-emerald-600" : "text-amber-600"}>{Math.round(progress)}% Funded</span>
                        </div>
                        <div className="w-full h-2 bg-gray-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                            <div className={cn("h-full rounded-full transition-all duration-1000", progress > 80 ? "bg-emerald-500" : "bg-amber-500")} style={{ width: `${progress}%` }}></div>
                        </div>
                    </div>
                </div>

                {/* Card 3: All Up to Date */}
                <div className="p-6 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl shadow-[0_2px_4px_rgba(0,0,0,0.02)] flex flex-col justify-between relative overflow-hidden">
                    <div className="relative z-10">
                        <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Filing Status</p>
                        <h3 className="text-3xl font-semibold tracking-tight text-emerald-600 dark:text-emerald-500">
                            All up to date
                        </h3>
                        <p className="text-sm text-zinc-500 mt-1">No pending filings</p>
                    </div>

                    <div className="mt-4 relative z-10">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 text-xs font-bold uppercase tracking-wide">
                            <CheckCircle2 size={12} /> Up to Date
                        </span>
                    </div>

                    <div className="absolute right-[-20px] top-[-20px] opacity-[0.03] dark:opacity-[0.05] pointer-events-none">
                        <CheckCircle2 size={140} />
                    </div>
                </div>
            </div>

            {/* 3. Mid Section: Charts & Jurisdictions */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Left: Liability Accrual Chart (2/3 width) */}
                <div className="lg:col-span-2 p-6 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl shadow-[0_2px_4px_rgba(0,0,0,0.02)]">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-bold text-lg text-zinc-900 dark:text-zinc-50">Liability Accrual</h3>
                        <div className="flex items-center gap-4 text-xs">
                            <div className="flex items-center gap-1.5 text-zinc-500">
                                <span className="w-2 h-2 rounded-full bg-zinc-800 dark:bg-zinc-200"></span> Income Tax
                            </div>
                            <div className="flex items-center gap-1.5 text-zinc-500">
                                <span className="w-2 h-2 rounded-full bg-teal-500"></span> Sales Tax (VAT)
                            </div>
                        </div>
                    </div>
                    <div className="h-[280px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={monthlyAccrualData} barSize={24} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" opacity={0.5} />
                                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} tickFormatter={(val) => `$${val}`} />
                                <Tooltip
                                    cursor={{ fill: 'rgba(0,0,0,0.02)' }}
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                />
                                <Bar dataKey="salesTax" stackId="a" fill="#14b8a6" radius={[0, 0, 0, 0]} />
                                <Bar dataKey="incomeTax" stackId="a" fill="#1f2937" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Right: Jurisdictions (1/3 width) */}
                <div className="p-6 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl shadow-[0_2px_4px_rgba(0,0,0,0.02)]">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-bold text-lg text-zinc-900 dark:text-zinc-50">Jurisdictions</h3>
                    </div>
                    <div className="space-y-4">
                        {jurisdictions.map((j) => (
                            <div key={j.country} className="flex items-center justify-between p-3 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors border border-transparent hover:border-zinc-100 dark:hover:border-zinc-800">
                                <div className="flex items-center gap-3">
                                    <span className="text-xl bg-gray-50 dark:bg-zinc-800 rounded px-1.5 py-0.5">{j.flag}</span>
                                    <div>
                                        <p className="font-bold text-sm text-zinc-900 dark:text-zinc-50">{j.country}</p>
                                        <p className="text-xs text-zinc-500">{j.nexus}</p>
                                    </div>
                                </div>
                                <span className="font-bold text-sm tabular-nums text-zinc-900 dark:text-zinc-50">
                                    ${j.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                </span>
                            </div>
                        ))}
                    </div>

                    <div className="mt-8 pt-6 border-t border-gray-100 dark:border-zinc-800">
                        <div className="flex items-center justify-between text-xs">
                            <span className="text-zinc-500">Need to register in EU?</span>
                            <button className="text-emerald-600 font-bold hover:underline flex items-center gap-0.5">
                                Check Thresholds <ChevronRight size={12} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* 4. Bottom: Filing History (Table) */}
            <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl shadow-[0_2px_4px_rgba(0,0,0,0.02)] overflow-hidden">
                <div className="p-6 border-b border-gray-200 dark:border-zinc-800 flex justify-between items-center">
                    <h3 className="font-bold text-lg text-zinc-900 dark:text-zinc-50">Filing History</h3>
                    <GlassButton className="text-xs h-8 px-3">View All</GlassButton>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-gray-50 dark:bg-zinc-800/50 text-xs font-bold text-zinc-500 uppercase tracking-wider">
                            <tr>
                                <th className="px-6 py-4">Period</th>
                                <th className="px-6 py-4">Tax Type</th>
                                <th className="px-6 py-4">Due Date</th>
                                <th className="px-6 py-4 text-right">Amount</th>
                                <th className="px-6 py-4 text-center">Status</th>
                                <th className="px-6 py-4 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-zinc-800">
                            {filingHistory.map((item) => (
                                <tr key={item.id} className="hover:bg-gray-50/50 dark:hover:bg-zinc-800/30 transition-colors">
                                    <td className="px-6 py-4 font-medium text-zinc-900 dark:text-zinc-100">{item.period}</td>
                                    <td className="px-6 py-4 text-zinc-600 dark:text-zinc-400">{item.type}</td>
                                    <td className="px-6 py-4 text-zinc-500">{item.due}</td>
                                    <td className="px-6 py-4 text-right font-bold tabular-nums text-zinc-900 dark:text-zinc-100">
                                        ${item.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <span className={cn(
                                            "inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide border",
                                            item.status === 'Paid' ? "bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-900/30" :
                                                item.status === 'Overdue' ? "bg-rose-50 text-rose-700 border-rose-100 dark:bg-rose-900/20 dark:text-rose-400 dark:border-rose-900/30" :
                                                    "bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-900/30"
                                        )}>
                                            {item.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button className="text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 font-medium text-xs transition-colors">
                                            View Return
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
