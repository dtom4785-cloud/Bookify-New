"use client";

import { GlassCard } from "@/components/ui/glass-card";
import { GlassButton } from "@/components/ui/glass-button";
import { ArrowUpRight, ArrowDownLeft, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";

const recentTransactions = [
    { id: 1, name: "Stripe Payout", date: "Today, 10:23 AM", amount: 1250.00, type: "income", status: "completed" },
    { id: 2, name: "Adobe Creative Cloud", date: "Yesterday", amount: -54.99, type: "expense", status: "completed" },
    { id: 3, name: "Upwork Escrow", date: "Mar 12, 2024", amount: -450.00, type: "expense", status: "pending" },
    { id: 4, name: "Client Payment - Globex", date: "Mar 10, 2024", amount: 3400.00, type: "income", status: "completed" },
    { id: 5, name: "WeWork Office", date: "Mar 01, 2024", amount: -850.00, type: "expense", status: "completed" },
];

export function RecentTransactionsWidget() {
    return (
        <GlassCard className="h-full flex flex-col p-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h3 className="text-lg font-semibold">Recent Transactions</h3>
                    <p className="text-sm text-muted-foreground">Latest financial activity</p>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
                {recentTransactions.map((tx) => (
                    <div key={tx.id} className="flex justify-between items-center group">
                        <div className="flex items-center gap-4">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${tx.type === 'income'
                                ? 'bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100'
                                : 'bg-zinc-50 text-zinc-500 dark:bg-white/5 dark:text-zinc-400'
                                }`}>
                                {tx.type === 'income' ? <ArrowUpRight size={18} /> : <ArrowDownLeft size={18} />}
                            </div>
                            <div>
                                <p className="font-medium text-sm">{tx.name}</p>
                                <p className="text-xs text-muted-foreground">{tx.date}</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className={`font-semibold text-sm ${tx.type === 'income' ? 'text-zinc-900 dark:text-zinc-100' : 'text-zinc-500 dark:text-zinc-400'
                                }`}>
                                {tx.type === 'income' ? '+' : '-'}${Math.abs(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </p>
                            <p className="text-[10px] text-muted-foreground capitalize">{tx.status}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-4 pt-4 border-t border-black/5 dark:border-white/5">
                <Link href="/transactions">
                    <GlassButton className="w-full text-xs h-8">View full history</GlassButton>
                </Link>
            </div>
        </GlassCard>
    );
}
