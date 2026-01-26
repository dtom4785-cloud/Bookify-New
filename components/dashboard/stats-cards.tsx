import { GlassCard } from "@/components/ui/glass-card";
import { ArrowUpRight, ArrowDownRight, DollarSign, Wallet, ShoppingBag, Receipt, CreditCard } from "lucide-react";

const stats = [
    { label: "Total Revenue", value: "£24,300", change: "+12%", trend: "up", icon: DollarSign },
    { label: "Net Profit", value: "£18,120", change: "-3%", trend: "down", icon: Wallet },
    { label: "Tax Collected", value: "£2,847", change: "+5%", trend: "up", icon: Receipt },
    { label: "Orders", value: "127", change: "+8%", trend: "up", icon: ShoppingBag },
    { label: "Cash Balance", value: "£14,239", change: "+1.2%", trend: "up", icon: CreditCard },
];

export function StatsCards() {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {stats.map((stat, i) => (
                <GlassCard key={i} className="p-5 flex flex-col justify-between group hover:border-blue-500/30 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                        <div className="p-2 rounded-lg bg-primary/5 text-primary group-hover:bg-blue-500/10 group-hover:text-blue-500 transition-colors">
                            <stat.icon size={18} />
                        </div>
                        <div className={`text-xs font-medium px-2 py-1 rounded-full flex items-center gap-1 ${stat.trend === "up" ? "bg-green-500/10 text-green-600" : "bg-red-500/10 text-red-600"
                            }`}>
                            {stat.change}
                            {stat.trend === "up" ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                        </div>
                    </div>
                    <div>
                        <div className="text-muted-foreground text-xs font-medium uppercase tracking-wider">{stat.label}</div>
                        <div className="text-2xl font-bold mt-1 tracking-tight">{stat.value}</div>
                    </div>
                </GlassCard>
            ))}
        </div>
    );
}
