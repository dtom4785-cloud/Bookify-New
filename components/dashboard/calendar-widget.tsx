"use client";

import { GlassCard } from "@/components/ui/glass-card";
import { GlassButton } from "@/components/ui/glass-button";
import { Calendar as CalendarIcon, Clock, AlertCircle, ChevronRight, Plus } from "lucide-react";

export function CalendarWidget() {
    const upcomingEvents = [
        { title: "Adobe CC Renewal", date: "Tomorrow", amount: "$54.99", type: "Subscription" },
        { title: "Tax Filing Deadline", date: "Jan 31", amount: "Due", type: "Tax" },
        { title: "Shopify Invoice", date: "Feb 01", amount: "$299.00", type: "Subscription" },
    ];

    return (
        <GlassCard className="h-[400px] flex flex-col p-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                        <CalendarIcon size={18} /> Upcoming
                    </h3>
                    <p className="text-sm text-muted-foreground">Purchases & Reminders</p>
                </div>
                <GlassButton className="h-8 w-8 p-0 rounded-full">
                    <Plus size={16} />
                </GlassButton>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3">
                {upcomingEvents.map((event, i) => (
                    <div key={i} className="flex gap-4 p-3 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors group cursor-pointer border border-transparent hover:border-black/5 dark:hover:border-white/5">
                        <div className="flex flex-col items-center justify-center w-12 h-12 rounded-lg bg-black/5 dark:bg-white/5 text-xs font-bold">
                            <span className="text-muted-foreground font-normal text-[10px] uppercase">{event.date.split(' ')[0]}</span>
                            <span>{event.date.split(' ')[1] || '24'}</span>
                        </div>
                        <div className="flex-1">
                            <p className="font-medium text-sm">{event.title}</p>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                                <span className={`px-1.5 py-0.5 rounded-md ${event.type === 'Tax' ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' : 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'}`}>
                                    {event.type}
                                </span>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="font-bold text-sm">{event.amount}</p>
                            <ChevronRight size={14} className="ml-auto mt-2 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-4 pt-4 border-t border-black/5 dark:border-white/5">
                <GlassButton className="w-full text-xs h-8">Open Calendar</GlassButton>
            </div>
        </GlassCard>
    );
}
