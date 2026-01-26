"use client";

import { useState, useEffect, useMemo } from "react";
import {
    ChevronLeft, ChevronRight, Plus,
    ArrowUpRight, ArrowDownRight, CheckCircle2,
    AlertCircle, Clock, Search, MoreHorizontal,
    Wallet, Receipt, Landmark
} from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

// --- TYPES & MOCK DATA ---

type EventType = 'payout' | 'bill' | 'tax' | 'task';
type EventStatus = 'upcoming' | 'completed' | 'overdue' | 'failed';

interface FinancialEvent {
    id: string;
    date: Date;
    title: string;
    amount?: number; // Positive for inflow, negative for outflow
    type: EventType;
    status: EventStatus;
    description?: string;
}

// Generate rich mock data for the current view
const generateMockEvents = (year: number, month: number): FinancialEvent[] => {
    const events: FinancialEvent[] = [];
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // 1. Shopify Payouts (Every 2-3 days)
    for (let day = 2; day <= daysInMonth; day += 3) {
        // Random amount between 800 and 5000
        const amount = Math.floor(Math.random() * 4200) + 800;
        events.push({
            id: `payout-${day}`,
            date: new Date(year, month, day, 14, 0), // 2 PM
            title: "Shopify Payout",
            amount: amount,
            type: 'payout',
            status: day < new Date().getDate() ? 'completed' : 'upcoming',
            description: `Daily payout settling to Chase Bank •••• 4242`
        });
    }

    // 2. Fixed Bills
    events.push({
        id: 'bill-shopify',
        date: new Date(year, month, 15, 9, 0),
        title: "Shopify Subscription",
        amount: -79.00,
        type: 'bill',
        status: new Date().getDate() > 15 ? 'completed' : 'upcoming',
        description: "Basic Plan + App Fees"
    });

    events.push({
        id: 'bill-marketing',
        date: new Date(year, month, 1, 10, 0),
        title: "Meta Ads Spend",
        amount: -1240.50,
        type: 'bill',
        status: 'completed',
        description: "Monthly ad spend settlement"
    });

    events.push({
        id: 'bill-software',
        date: new Date(year, month, 22, 9, 0),
        title: "Klaviyo",
        amount: -350.00,
        type: 'bill',
        status: 'upcoming',
        description: "Email marketing platform"
    });

    // 3. Tax Events
    events.push({
        id: 'tax-sales',
        date: new Date(year, month, 20, 17, 0),
        title: "Sales Tax Filing (CA)",
        type: 'tax',
        status: 'upcoming',
        description: "Q3 Sales Tax Filing for California Nexus"
    });

    // 4. Tasks
    events.push({
        id: 'task-close',
        date: new Date(year, month, daysInMonth, 17, 0),
        title: "Monthly Bookkeeping Close",
        type: 'task',
        status: 'upcoming'
    });

    return events;
};

// --- COMPONENTS ---

const EventIcon = ({ type }: { type: EventType }) => {
    switch (type) {
        case 'payout': return <div className="p-1.5 bg-emerald-100 text-emerald-600 rounded-md"><ArrowDownRight size={14} /></div>;
        case 'bill': return <div className="p-1.5 bg-rose-100 text-rose-600 rounded-md"><ArrowUpRight size={14} /></div>;
        case 'tax': return <div className="p-1.5 bg-amber-100 text-amber-600 rounded-md"><Landmark size={14} /></div>;
        case 'task': return <div className="p-1.5 bg-blue-100 text-blue-600 rounded-md"><CheckCircle2 size={14} /></div>;
    }
};

const StatusBadge = ({ status }: { status: EventStatus }) => {
    switch (status) {
        case 'upcoming': return <span className="text-[10px] font-medium px-2 py-0.5 bg-zinc-100 text-zinc-600 rounded-full border border-zinc-200">Upcoming</span>;
        case 'completed': return <span className="text-[10px] font-medium px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded-full border border-emerald-100">Paid</span>;
        case 'overdue': return <span className="text-[10px] font-medium px-2 py-0.5 bg-rose-50 text-rose-600 rounded-full border border-rose-100 flex items-center gap-1"><AlertCircle size={10} /> Overdue</span>;
        default: return null;
    }
};

export default function CalendarPage() {
    const router = useRouter();
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState<Date>(new Date());
    const [events, setEvents] = useState<FinancialEvent[]>([]);

    // --- INITIALIZATION ---
    useEffect(() => {
        // Hydrate with mock data for the demo view
        // In real app, fetch from API here
        setEvents(generateMockEvents(currentDate.getFullYear(), currentDate.getMonth()));
    }, [currentDate]);

    // --- HELPERS ---
    const getDaysInMonth = (date: Date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);

        const days = [];
        const startPadding = firstDay.getDay(); // 0 = Sun

        // Padding
        for (let i = startPadding - 1; i >= 0; i--) {
            days.push({ date: new Date(year, month, -i), isCurrentMonth: false });
        }
        // Current
        for (let i = 1; i <= lastDay.getDate(); i++) {
            days.push({ date: new Date(year, month, i), isCurrentMonth: true });
        }
        // End Padding
        const remaining = 42 - days.length;
        for (let i = 1; i <= remaining; i++) {
            days.push({ date: new Date(year, month + 1, i), isCurrentMonth: false });
        }
        return days;
    };

    const calendarGrid = useMemo(() => getDaysInMonth(currentDate), [currentDate]);

    const getDayEvents = (date: Date) => events.filter(e =>
        e.date.getDate() === date.getDate() &&
        e.date.getMonth() === date.getMonth() &&
        e.date.getFullYear() === date.getFullYear()
    );

    const getDailyNet = (dayEvents: FinancialEvent[]) => {
        return dayEvents.reduce((acc, e) => acc + (e.amount || 0), 0);
    };

    const formatMoney = (amount: number) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(Math.abs(amount));
    };

    const changeMonth = (delta: number) => {
        const newDate = new Date(currentDate);
        newDate.setMonth(newDate.getMonth() + delta);
        setCurrentDate(newDate);
    };

    const selectedDayEvents = getDayEvents(selectedDate);
    const selectedDayNet = getDailyNet(selectedDayEvents);

    // --- RENDER ---
    return (
        <div className="h-screen bg-[#F8FAFC] text-zinc-900 font-sans flex flex-col overflow-hidden">

            {/* 1. HEADER (Global Controls) */}
            <header className="h-16 border-b border-zinc-200 bg-white px-6 flex items-center justify-between shrink-0 z-20">
                <div className="flex items-center gap-4">
                    <button onClick={() => router.back()} className="p-2 hover:bg-zinc-100 rounded-full text-zinc-500 transition-colors">
                        <ChevronLeft size={20} />
                    </button>
                    <div>
                        <h1 className="text-lg font-bold text-zinc-900 tracking-tight">Calendar</h1>
                        <p className="text-xs text-zinc-500 font-medium">Financial Schedule & Cashflow</p>
                    </div>
                </div>

                <div className="flex items-center gap-3 bg-zinc-100/50 p-1 rounded-lg border border-zinc-200">
                    <button onClick={() => changeMonth(-1)} className="p-1.5 hover:bg-white hover:shadow-sm rounded-md transition-all text-zinc-600">
                        <ChevronLeft size={16} />
                    </button>
                    <span className="w-32 text-center text-sm font-semibold text-zinc-900">
                        {currentDate.toLocaleDateString('default', { month: 'long', year: 'numeric' })}
                    </span>
                    <button onClick={() => changeMonth(1)} className="p-1.5 hover:bg-white hover:shadow-sm rounded-md transition-all text-zinc-600">
                        <ChevronRight size={16} />
                    </button>
                </div>

                <div className="flex items-center gap-3">
                    <div className="flex bg-zinc-100 p-0.5 rounded-lg border border-zinc-200">
                        <button className="px-3 py-1.5 bg-white shadow-sm rounded-md text-xs font-semibold text-zinc-900">Month</button>
                        <button className="px-3 py-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-900">Week</button>
                    </div>
                    <button className="flex items-center gap-2 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow-sm text-sm font-medium transition-colors">
                        <Plus size={16} /> Add Schedule
                    </button>
                </div>
            </header>

            {/* 2. MAIN CONTENT (Two Column) */}
            <div className="flex-1 flex overflow-hidden">

                {/* LEFT: CALENDAR GRID */}
                <div className="flex-1 flex flex-col bg-white border-r border-zinc-200 overflow-y-auto">
                    {/* Days Header */}
                    <div className="grid grid-cols-7 border-b border-zinc-200 sticky top-0 bg-white z-10">
                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                            <div key={day} className="py-3 text-center text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                                {day}
                            </div>
                        ))}
                    </div>

                    {/* Grid Cells */}
                    <div className="flex-1 grid grid-cols-7 auto-rows-fr bg-zinc-100 gap-px border-b border-zinc-200">
                        {calendarGrid.map((day, i) => {
                            const isToday = new Date().toDateString() === day.date.toDateString();
                            const isSelected = selectedDate.toDateString() === day.date.toDateString();
                            const dayEvents = getDayEvents(day.date);
                            const net = getDailyNet(dayEvents);

                            return (
                                <div
                                    key={i}
                                    onClick={() => setSelectedDate(day.date)}
                                    className={cn(
                                        "min-h-[120px] bg-white p-3 flex flex-col gap-2 cursor-pointer transition-colors relative group",
                                        !day.isCurrentMonth && "bg-zinc-50/50 text-zinc-400",
                                        isSelected && "bg-indigo-50/30 ring-inset ring-2 ring-indigo-500 z-10",
                                        !isSelected && "hover:bg-zinc-50"
                                    )}
                                >
                                    {/* Date Header */}
                                    <div className="flex justify-between items-start">
                                        <span className={cn(
                                            "text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full",
                                            isToday ? "bg-indigo-600 text-white shadow-sm" : "text-zinc-700",
                                            !day.isCurrentMonth && "text-zinc-400"
                                        )}>
                                            {day.date.getDate()}
                                        </span>
                                        {net !== 0 && (
                                            <span className={cn(
                                                "text-[10px] font-bold tabular-nums",
                                                net > 0 ? "text-emerald-600" : "text-zinc-400"
                                            )}>
                                                {net > 0 ? '+' : '-'}{formatMoney(net)}
                                            </span>
                                        )}
                                    </div>

                                    {/* Events Stack */}
                                    <div className="space-y-1 mt-1">
                                        {dayEvents.slice(0, 3).map((e, idx) => (
                                            <div key={idx} className={cn(
                                                "text-[10px] px-1.5 py-1 rounded truncate border flex items-center gap-1.5 font-medium",
                                                e.type === 'payout' ? "bg-emerald-50 text-emerald-700 border-emerald-100" :
                                                    e.type === 'bill' ? "bg-white text-zinc-600 border-zinc-200" :
                                                        e.type === 'tax' ? "bg-amber-50 text-amber-700 border-amber-100" :
                                                            "bg-zinc-50 text-zinc-600 border-zinc-200"
                                            )}>
                                                <div className={cn("w-1.5 h-1.5 rounded-full shrink-0",
                                                    e.type === 'payout' ? "bg-emerald-500" :
                                                        e.type === 'bill' ? "bg-rose-400" :
                                                            e.type === 'tax' ? "bg-amber-400" : "bg-zinc-400"
                                                )} />
                                                {e.title}
                                            </div>
                                        ))}
                                        {dayEvents.length > 3 && (
                                            <div className="text-[10px] font-medium text-zinc-400 pl-1">
                                                +{dayEvents.length - 3} more
                                            </div>
                                        )}
                                    </div>

                                    {/* Action Hover */}
                                    <button className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 p-1 hover:bg-zinc-200 rounded-md transition-opacity">
                                        <Plus size={14} className="text-zinc-500" />
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* RIGHT: AGENDA / DETAIL SIDEBAR */}
                <div className="w-96 bg-white flex flex-col border-l border-zinc-200 shrink-0">
                    {/* Sidebar Header */}
                    <div className="p-6 border-b border-zinc-100">
                        <h2 className="text-lg font-bold text-zinc-900 flex items-center gap-2">
                            {selectedDate.toLocaleDateString('default', { weekday: 'long' })}
                            <span className="text-zinc-400 font-normal text-sm">
                                {selectedDate.toLocaleDateString('default', { month: 'short', day: 'numeric' })}
                            </span>
                        </h2>

                        {/* Daily Summary Card */}
                        <div className="mt-4 p-4 bg-zinc-50 rounded-xl border border-zinc-100">
                            <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1">Net Cashflow</p>
                            <div className="flex items-center gap-3">
                                <span className={cn(
                                    "text-3xl font-bold tracking-tight",
                                    selectedDayNet >= 0 ? "text-zinc-900" : "text-zinc-900"
                                )}>
                                    {selectedDayNet >= 0 ? '+' : '-'}{formatMoney(selectedDayNet)}
                                </span>
                                {selectedDayNet !== 0 && (
                                    <span className={cn(
                                        "text-xs font-bold px-2 py-1 rounded-full",
                                        selectedDayNet > 0 ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                                    )}>
                                        {selectedDayNet > 0 ? 'Inflow' : 'Outflow'}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Timeline List */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-6">
                        {selectedDayEvents.length > 0 ? (
                            <div className="space-y-4">
                                {selectedDayEvents.map((event) => (
                                    <div key={event.id} className="group relative pl-4 border-l-2 border-zinc-100 hover:border-indigo-500 transition-colors">
                                        <div className="flex justify-between items-start mb-1">
                                            <div className="flex items-center gap-2">
                                                <h3 className="text-sm font-semibold text-zinc-900">{event.title}</h3>
                                                {event.type === 'tax' && <span className="text-[9px] bg-amber-100 text-amber-700 px-1.5 rounded border border-amber-200 font-bold">TAX</span>}
                                            </div>
                                            <StatusBadge status={event.status} />
                                        </div>

                                        <p className="text-xs text-zinc-500 leading-relaxed max-w-[90%]">
                                            {event.description || (event.type === 'payout' ? 'Payout processing' : event.type === 'bill' ? 'Automatic payment' : 'Scheduled task')}
                                        </p>

                                        {event.amount && (
                                            <div className="mt-2 flex items-center gap-2">
                                                <span className={cn(
                                                    "text-sm font-bold tabular-nums",
                                                    event.amount > 0 ? "text-emerald-600" : "text-zinc-900"
                                                )}>
                                                    {event.amount > 0 ? '+' : '-'}{formatMoney(event.amount)}
                                                </span>
                                            </div>
                                        )}

                                        {/* Hover Actions */}
                                        <div className="absolute top-0 right-0 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                                            <button className="p-1.5 hover:bg-zinc-100 rounded text-zinc-400 hover:text-indigo-600">
                                                <MoreHorizontal size={14} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-center text-zinc-400 space-y-4 pt-10 opacity-60">
                                <div className="w-16 h-16 bg-zinc-50 rounded-full flex items-center justify-center border border-zinc-100">
                                    <CalendarIcon size={24} />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-zinc-600">No events scheduled</p>
                                    <p className="text-xs">Select another day or add a new event.</p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Sidebar Footer */}
                    <div className="p-6 border-t border-zinc-200 bg-zinc-50">
                        <button className="w-full py-2.5 bg-white border border-zinc-200 text-zinc-700 text-sm font-medium rounded-lg shadow-sm hover:bg-zinc-50 transition-colors flex items-center justify-center gap-2">
                            <Plus size={16} /> Add Event to {selectedDate.getDate()}th
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

function CalendarIcon({ size, className }: { size?: number, className?: string }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
        >
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
            <line x1="16" y1="2" x2="16" y2="6"></line>
            <line x1="8" y1="2" x2="8" y2="6"></line>
            <line x1="3" y1="10" x2="21" y2="10"></line>
        </svg>
    )
}
