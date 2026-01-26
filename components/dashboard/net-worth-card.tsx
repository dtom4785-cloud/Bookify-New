"use client";

import { GlassCard } from "@/components/ui/glass-card";

export function NetWorthCard() {
    return (
        <div className="rounded-2xl p-8 text-white bg-emerald-700 h-full flex flex-col justify-between shadow-lg">
            <div>
                <h3 className="text-emerald-100 font-medium">Net Worth & Account Balances</h3>
                <div className="text-4xl font-bold mt-2">$100,450k</div>
                <div className="text-emerald-200 text-sm mt-1">$100,450k of $300,456k</div>
            </div>

            <div className="space-y-4 mt-8">
                {[
                    { label: "City Group", val: "100k", width: "40%" },
                    { label: "PNC Financial Bank", val: "200k", width: "60%" },
                    { label: "HSBC Group", val: "400k", width: "80%" },
                    { label: "Bank of Mellon", val: "100k", width: "30%" },
                ].map((item, i) => (
                    <div key={i} className="flex items-center gap-4">
                        <span className="text-sm font-medium w-32 text-emerald-100">{item.label}</span>
                        <div className="flex-1 h-2 bg-black/20 rounded-full overflow-hidden">
                            <div className="h-full bg-white rounded-full" style={{ width: item.width }}></div>
                        </div>
                        <span className="text-sm text-emerald-100 w-12 text-right">{item.val}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}
