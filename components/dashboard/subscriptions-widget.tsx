"use client";

import { GlassCard } from "@/components/ui/glass-card";
import { GlassButton } from "@/components/ui/glass-button";
import { ShoppingBag, Server, CheckCircle2, Zap, CreditCard } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

const subscriptions = [
    { name: "Adobe Creative Cloud", cost: 54.99, renewal: "Monthly", icon: <Zap className="text-red-500" size={18} /> },
    { name: "Shopify", cost: 299.00, renewal: "Monthly", icon: <div className="relative w-5 h-5"><Image src="https://upload.wikimedia.org/wikipedia/commons/0/0e/Shopify_bag_logo.svg" alt="Shopify" fill className="object-contain" /></div> },
    { name: "G Suite Enterprise", cost: 24.00, renewal: "User/Mo", icon: <CreditCard className="text-blue-500" size={18} /> },
];

export function SubscriptionsWidget() {
    return (
        <GlassCard className="h-full flex flex-col p-6">
            <h3 className="text-lg font-semibold mb-1">Subscriptions</h3>
            <p className="text-sm text-muted-foreground mb-4">Recurring expenses</p>

            <div className="flex-1 space-y-4">
                {subscriptions.map((sub, i) => (
                    <div key={i} className="flex justify-between items-center group">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-black/5 dark:bg-white/5 flex items-center justify-center">
                                {sub.icon}
                            </div>
                            <div>
                                <p className="font-medium text-sm">{sub.name}</p>
                                <p className="text-[10px] text-muted-foreground">{sub.renewal}</p>
                            </div>
                        </div>
                        <p className="font-bold text-sm">${sub.cost}</p>
                    </div>
                ))}
            </div>
            <div className="mt-4 pt-4 border-t border-black/5 dark:border-white/5">
                <Link href="/subscriptions">
                    <GlassButton className="w-full text-xs h-8">Manage Subs</GlassButton>
                </Link>
            </div>
        </GlassCard>
    );
}
