"use client";

import { GlassCard } from "@/components/ui/glass-card";
import { GlassButton } from "@/components/ui/glass-button";
import { User, CreditCard, Building, Globe, Bell, Palette, Monitor, Smartphone, Users, Sun, Moon } from "lucide-react";
import { useState } from "react";
import { useTheme } from "next-themes";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function SettingsPage() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('General');
    const { setTheme } = useTheme();

    const teamMembers: any[] = []; // Default empty as requested

    const renderContent = () => {
        switch (activeTab) {
            case 'General':
                return (
                    <div className="space-y-6">
                        <GlassCard>
                            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                                <Building size={18} /> Business Profile
                            </h3>
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-medium text-muted-foreground">Business Name</label>
                                        <input type="text" defaultValue="Acme Corp" className="w-full bg-white/5 border border-black/10 dark:border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-black/20 dark:focus:border-white/20 transition-colors bg-transparent" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-medium text-muted-foreground">Tax ID / VAT</label>
                                        <input type="text" defaultValue="GB 123 456 789" className="w-full bg-white/5 border border-black/10 dark:border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-black/20 dark:focus:border-white/20 transition-colors bg-transparent" />
                                    </div>
                                </div>
                            </div>
                        </GlassCard>

                        <GlassCard>
                            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                                <User size={18} /> Personal Profile
                            </h3>
                            <div className="flex items-center gap-4 mb-6">
                                <div className="w-16 h-16 rounded-full bg-gray-200 overflow-hidden border border-black/10">
                                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-tr from-blue-100 to-indigo-100 text-indigo-600 text-xl font-bold">
                                        JM
                                    </div>
                                </div>
                                <div>
                                    <GlassButton className="text-xs py-1 h-auto px-3">Change Avatar</GlassButton>
                                    <p className="text-xs text-muted-foreground mt-2">Max file size 5MB.</p>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-medium text-muted-foreground">Full Name</label>
                                <input type="text" defaultValue="John Maverick" className="w-full bg-white/5 border border-black/10 dark:border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-black/20 dark:focus:border-white/20 transition-colors bg-transparent" />
                            </div>
                        </GlassCard>
                    </div>
                );
            case 'Team':
                return (
                    <GlassCard>
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-semibold flex items-center gap-2">
                                <Users size={18} /> Team Members
                            </h3>
                            <GlassButton className="text-xs py-1 h-auto px-3">Invite Member</GlassButton>
                        </div>
                        <div className="space-y-4">
                            {teamMembers.length > 0 ? (
                                teamMembers.map((member, i) => (
                                    <div key={i} className="flex justify-between items-center p-3 rounded-xl bg-black/[0.02] dark:bg-white/[0.02] border border-transparent hover:border-black/5 dark:hover:border-white/5 transition-colors">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${member.color}`}>
                                                {member.avatar}
                                            </div>
                                            <div>
                                                <p className="font-medium text-sm">{member.name}</p>
                                                <p className="text-xs text-muted-foreground">{member.email}</p>
                                            </div>
                                        </div>
                                        <span className="text-xs font-medium px-2 py-1 rounded-full bg-black/5 dark:bg-white/5 text-muted-foreground">
                                            {member.role}
                                        </span>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-12 text-muted-foreground">
                                    <div className="mx-auto w-12 h-12 bg-black/5 dark:bg-white/5 rounded-full flex items-center justify-center mb-3">
                                        <Users size={20} className="opacity-50" />
                                    </div>
                                    <p className="text-sm">No team members yet.</p>
                                    <p className="text-xs mt-1">Invite your team to collaborate.</p>
                                </div>
                            )}
                        </div>
                    </GlassCard>
                );
            case 'Billing':
                return (
                    <GlassCard className="flex flex-col items-center justify-center min-h-[300px] text-center">
                        <div className="w-16 h-16 rounded-full bg-black/5 dark:bg-white/5 flex items-center justify-center mb-4">
                            <CreditCard size={32} className="text-muted-foreground" />
                        </div>
                        <h3 className="text-lg font-medium">Billing Settings</h3>
                        <p className="text-sm text-muted-foreground mb-4">Manage your subscription and payment methods.</p>
                        <GlassButton>Manage Subscription</GlassButton>
                    </GlassCard>
                );
            case 'Notifications':
                return (
                    <GlassCard className="flex flex-col items-center justify-center min-h-[300px] text-center">
                        <div className="w-16 h-16 rounded-full bg-black/5 dark:bg-white/5 flex items-center justify-center mb-4">
                            <Bell size={32} className="text-muted-foreground" />
                        </div>
                        <h3 className="text-lg font-medium">Notifications</h3>
                        <p className="text-sm text-muted-foreground">Choose when and how you want to be notified.</p>
                    </GlassCard>
                );
            default:
                return null;
        }
    }

    return (
        <div className="space-y-6 max-w-5xl mx-auto pb-20">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
                <p className="text-muted-foreground mt-1">Manage your account and preferences.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                {/* Sidebar Nav */}
                <div className="md:col-span-1 space-y-1">
                    {['General', 'Team', 'Billing', 'Notifications'].map((item) => (
                        <button
                            key={item}
                            onClick={() => setActiveTab(item)}
                            className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${activeTab === item
                                ? 'bg-black text-white dark:bg-white dark:text-black shadow-md'
                                : 'text-muted-foreground hover:bg-black/5 dark:hover:bg-white/5 hover:text-foreground'
                                }`}
                        >
                            {item}
                        </button>
                    ))}

                    <div className="pt-4 mt-4 border-t border-black/5 dark:border-white/5">
                        <button
                            onClick={async () => {
                                await supabase.auth.signOut();
                                window.location.href = '/login';
                            }}
                            className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all flex items-center gap-2"
                        >
                            Log Out
                        </button>
                    </div>
                </div>

                {/* Main Content */}
                <div className="md:col-span-3 space-y-6">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2 }}
                        >
                            {renderContent()}
                        </motion.div>
                    </AnimatePresence>

                    <div className="flex justify-end gap-2 mt-8">
                        <GlassButton className="text-muted-foreground hover:text-foreground">Cancel</GlassButton>
                        <GlassButton className="bg-black text-white dark:bg-white dark:text-black hover:opacity-90">Save Changes</GlassButton>
                    </div>
                </div>
            </div>
        </div>
    );
}
