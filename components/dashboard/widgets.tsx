"use client";

import { GlassCard } from "@/components/ui/glass-card";
import { ArrowUpRight, ArrowDownRight, CheckCircle, Clock, AlertCircle } from "lucide-react";

export function BankAccountsWidget() {
    return (
        <GlassCard className="flex flex-col h-full">
            <h3 className="font-semibold mb-4">Bank Accounts</h3>
            <div className="space-y-4">
                <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800/30">
                    <p className="text-xs text-muted-foreground font-medium">Business Bank Account</p>
                    <div className="flex justify-between items-end mt-1">
                        <span className="text-lg font-bold">£24,050.00</span>
                        <span className="text-xs text-muted-foreground">99-04-04</span>
                    </div>
                </div>
                <div className="p-3 rounded-xl bg-purple-50 dark:bg-purple-900/10 border border-purple-100 dark:border-purple-800/30">
                    <p className="text-xs text-muted-foreground font-medium">Business Savings</p>
                    <div className="flex justify-between items-end mt-1">
                        <span className="text-lg font-bold">£8,400.00</span>
                        <span className="text-xs text-muted-foreground">89-03-03</span>
                    </div>
                </div>
            </div>
        </GlassCard>
    );
}

export function InvoicesWidget() {
    return (
        <GlassCard className="flex flex-col h-full">
            <h3 className="font-semibold mb-4">Invoices Owed to You</h3>
            <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-black/5 pb-2">
                    <div>
                        <p className="text-sm font-medium">Acme Corp</p>
                        <p className="text-xs text-muted-foreground">Due Tomorrow</p>
                    </div>
                    <span className="font-bold">£1,200</span>
                </div>
                <div className="flex items-center justify-between border-b border-black/5 pb-2">
                    <div>
                        <p className="text-sm font-medium">Globex Inc</p>
                        <p className="text-xs text-red-500">Overdue (2 days)</p>
                    </div>
                    <span className="font-bold">£450</span>
                </div>
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium">Stark Ind</p>
                        <p className="text-xs text-muted-foreground">Due in 5 days</p>
                    </div>
                    <span className="font-bold">£3,400</span>
                </div>
            </div>
        </GlassCard>
    );
}

export function TasksWidget() {
    return (
        <GlassCard className="flex flex-col h-full">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
                Tasks <span className="bg-red-100 text-red-600 text-[10px] px-2 py-0.5 rounded-full">3 New</span>
            </h3>
            <div className="space-y-2">
                <div className="flex items-start gap-3 p-2 hover:bg-black/5 rounded-lg transition-colors cursor-pointer">
                    <CheckCircle size={16} className="mt-0.5 text-muted-foreground hover:text-green-500" />
                    <div className="text-sm">Review expenses for March</div>
                </div>
                <div className="flex items-start gap-3 p-2 hover:bg-black/5 rounded-lg transition-colors cursor-pointer">
                    <AlertCircle size={16} className="mt-0.5 text-amber-500" />
                    <div className="text-sm">Approve pending invoices</div>
                </div>
                <div className="flex items-start gap-3 p-2 hover:bg-black/5 rounded-lg transition-colors cursor-pointer">
                    <Clock size={16} className="mt-0.5 text-muted-foreground" />
                    <div className="text-sm">Send tax summary to accountant</div>
                </div>
            </div>
        </GlassCard>
    );
}

export function BillsWidget() {
    return (
        <GlassCard className="flex flex-col h-full">
            <h3 className="font-semibold mb-4">Bills to Pay</h3>
            <div className="relative pt-2">
                <div className="absolute left-3 top-0 bottom-0 w-0.5 bg-black/5"></div>
                <div className="space-y-6">
                    <div className="relative pl-8">
                        <div className="absolute left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-red-400 border border-white"></div>
                        <p className="text-sm font-medium">Adobe CC Subscription</p>
                        <p className="text-xs text-muted-foreground">£19.99 • Due Today</p>
                    </div>
                    <div className="relative pl-8">
                        <div className="absolute left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-orange-300 border border-white"></div>
                        <p className="text-sm font-medium">Office Rent</p>
                        <p className="text-xs text-muted-foreground">£850.00 • Due in 3 days</p>
                    </div>
                    <div className="relative pl-8">
                        <div className="absolute left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-gray-300 border border-white"></div>
                        <p className="text-sm font-medium">Xero Subscription</p>
                        <p className="text-xs text-muted-foreground">£24.00 • Due next week</p>
                    </div>
                </div>
            </div>
        </GlassCard>
    )
}
