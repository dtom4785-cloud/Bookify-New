"use client";

import { GlassCard } from "@/components/ui/glass-card";
import { Smile } from "lucide-react";

export default function ReportingPage() {
    return (
        <div className="h-full flex items-center justify-center p-8">
            <GlassCard className="max-w-md w-full p-12 flex flex-col items-center text-center space-y-6">
                <div className="w-20 h-20 rounded-full bg-black/5 dark:bg-white/5 flex items-center justify-center">
                    <Smile size={40} className="text-muted-foreground" />
                </div>
                <div className="space-y-2">
                    <h1 className="text-2xl font-bold">Coming Soon</h1>
                    <p className="text-muted-foreground">
                        Detailed reporting logic is being built. Stay tuned!
                    </p>
                </div>
                <div className="pt-4">
                    <span className="text-2xl">😊</span>
                </div>
            </GlassCard>
        </div>
    );
}
