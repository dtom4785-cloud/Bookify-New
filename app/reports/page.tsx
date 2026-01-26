"use client";

import { GlassCard } from "@/components/ui/glass-card";
import { GlassButton } from "@/components/ui/glass-button";
import { Download, PieChart, TrendingUp, Calendar } from "lucide-react";

export default function ReportsPage() {
    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Financial Reports</h1>
                    <p className="text-muted-foreground mt-1">Detailed breakdown of P&L, Tax, and Cashflow.</p>
                </div>
                <GlassButton className="flex items-center gap-2">
                    <Download size={16} /> Export PDF
                </GlassButton>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Simple Tax Summary Card */}
                <GlassCard className="col-span-1 md:col-span-3 lg:col-span-1 bg-gradient-to-br from-indigo-500/5 to-purple-500/5">
                    <div className="flex items-start justify-between mb-4">
                        <div className="p-2 bg-indigo-500/10 text-indigo-600 rounded-lg">
                            <PieChart size={20} />
                        </div>
                        <span className="text-xs font-semibold bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full dark:bg-indigo-900 dark:text-indigo-300">Est. Tax</span>
                    </div>
                    <h3 className="text-muted-foreground text-sm font-medium">Estimated Tax Owed</h3>
                    <div className="text-3xl font-bold mt-2">£4,285.00</div>
                    <p className="text-xs text-muted-foreground mt-2">Based on 20% VAT rate • <span className="underline cursor-pointer hover:text-primary">View details</span></p>
                </GlassCard>

                {/* Dummy P&L */}
                <GlassCard className="col-span-1 md:col-span-3 lg:col-span-2">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="font-semibold text-lg flex items-center gap-2">
                            <TrendingUp size={18} className="text-muted-foreground" />
                            Profit & Loss
                        </h3>
                        <div className="flex gap-2">
                            <button className="text-xs font-medium px-3 py-1.5 rounded-full bg-primary/10 text-primary">YTD</button>
                            <button className="text-xs font-medium px-3 py-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors">Q4</button>
                            <button className="text-xs font-medium px-3 py-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors">Nov</button>
                        </div>
                    </div>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center p-3 rounded-lg bg-green-500/5 hover:bg-green-500/10 transition-colors">
                            <span className="font-medium">Total Income</span>
                            <span className="font-bold text-green-600">£84,230.00</span>
                        </div>
                        <div className="flex justify-between items-center p-3 rounded-lg bg-red-500/5 hover:bg-red-500/10 transition-colors">
                            <span className="font-medium">Total Expenses</span>
                            <span className="font-bold text-red-600">£32,150.00</span>
                        </div>
                        <div className="flex justify-between items-center p-3 rounded-lg border-t border-white/10 mt-4">
                            <span className="font-bold text-lg">Net Profit</span>
                            <span className="font-bold text-lg text-primary">£52,080.00</span>
                        </div>
                    </div>
                </GlassCard>
            </div>

            <GlassCard>
                <div className="mb-6 flex items-center justify-between">
                    <h3 className="font-semibold text-lg flex items-center gap-2">
                        <Calendar size={18} className="text-muted-foreground" />
                        Tax Year Summary (2025/2026)
                    </h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs uppercase bg-white/5 text-muted-foreground">
                            <tr>
                                <th className="p-3 pl-4 rounded-l-lg">Quarter</th>
                                <th className="p-3">Gross Revenue</th>
                                <th className="p-3">Allowable Exp.</th>
                                <th className="p-3">Taxable Income</th>
                                <th className="p-3 rounded-r-lg text-right pr-4">Est. Tax (20%)</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            <tr className="group hover:bg-white/5 transition-colors">
                                <td className="p-4 pl-4 font-medium">Q1 (Apr-Jun)</td>
                                <td className="p-4 font-mono">£21,500</td>
                                <td className="p-4 font-mono text-red-500/80">£8,200</td>
                                <td className="p-4 font-mono">£13,300</td>
                                <td className="p-4 text-right pr-4 font-bold font-mono">£2,660</td>
                            </tr>
                            <tr className="group hover:bg-white/5 transition-colors">
                                <td className="p-4 pl-4 font-medium">Q2 (Jul-Sep)</td>
                                <td className="p-4 font-mono">£24,300</td>
                                <td className="p-4 font-mono text-red-500/80">£6,100</td>
                                <td className="p-4 font-mono">£18,200</td>
                                <td className="p-4 text-right pr-4 font-bold font-mono">£3,640</td>
                            </tr>
                            <tr className="group hover:bg-white/5 transition-colors opacity-50">
                                <td className="p-4 pl-4 font-medium">Q3 (Oct-Dec)</td>
                                <td className="p-4 font-mono">-</td>
                                <td className="p-4 font-mono text-red-500/80">-</td>
                                <td className="p-4 font-mono">-</td>
                                <td className="p-4 text-right pr-4 font-bold font-mono">-</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </GlassCard>
        </div>
    );
}
