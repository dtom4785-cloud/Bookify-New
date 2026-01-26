"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { Loader2, ArrowRight, Building2, User, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

export default function OnboardingPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [fullName, setFullName] = useState("");
    const [companyName, setCompanyName] = useState("");
    const [error, setError] = useState<string | null>(null);

    // Prefill name if available from Google
    useEffect(() => {
        const fetchUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user?.user_metadata?.full_name) {
                setFullName(user.user_metadata.full_name);
            }
            if (user?.user_metadata?.onboarding_completed) {
                router.replace("/");
            }
        };
        fetchUser();
    }, [router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        try {
            const { error: updateError } = await supabase.auth.updateUser({
                data: {
                    full_name: fullName,
                    company_name: companyName,
                    onboarding_completed: true
                }
            });

            if (updateError) throw updateError;

            // Simple delay to show success state if needed
            await new Promise(r => setTimeout(r, 800));

            router.refresh();
            router.replace("/");

        } catch (err: any) {
            setError(err.message || "Something went wrong.");
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-white dark:bg-zinc-950 px-4">

            <div className="w-full max-w-md space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">

                {/* Logo Area */}
                <div className="flex flex-col items-center gap-6 mb-8 text-center">
                    <img src="/logo-new.png" alt="Bookify" className="h-16 w-auto object-contain" />
                    <div className="space-y-2">
                        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                            Welcome to Bookify
                        </h1>
                        <p className="text-muted-foreground text-sm max-w-xs mx-auto">
                            Let’s set up your profile so we can tailor your dashboard experience.
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">

                    {/* Full Name */}
                    <div className="space-y-2">
                        <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                            Full Name
                        </label>
                        <div className="relative">
                            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none">
                                <User size={18} />
                            </div>
                            <input
                                required
                                type="text"
                                placeholder="e.g. Tom Dickinson"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                className="w-full px-4 py-3 pl-10 rounded-xl border border-gray-200 dark:border-zinc-800 bg-transparent focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none text-sm placeholder:text-gray-400"
                            />
                        </div>
                    </div>

                    {/* Company Name */}
                    <div className="space-y-2">
                        <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                            Company Name
                        </label>
                        <div className="relative">
                            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none">
                                <Building2 size={18} />
                            </div>
                            <input
                                required
                                type="text"
                                placeholder="e.g. Acme Corp"
                                value={companyName}
                                onChange={(e) => setCompanyName(e.target.value)}
                                className="w-full px-4 py-3 pl-10 rounded-xl border border-gray-200 dark:border-zinc-800 bg-transparent focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none text-sm placeholder:text-gray-400"
                            />
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Using the name your customers know you by.
                        </p>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="p-3 rounded-lg bg-red-50 text-red-600 text-xs font-medium border border-red-100 flex items-center gap-2">
                            <span className="w-1 h-4 bg-red-500 rounded-full block"></span>
                            {error}
                        </div>
                    )}

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl shadow-lg shadow-blue-500/20 hover:shadow-xl transition-all active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {isLoading ? (
                            <Loader2 className="animate-spin text-white/80" size={20} />
                        ) : (
                            <>
                                Complete Setup
                                <ArrowRight size={18} />
                            </>
                        )}
                    </button>
                </form>

                {/* Progress Indicator */}
                <div className="mt-8 pt-6 border-t border-gray-100 dark:border-zinc-800 flex items-center justify-between text-xs text-muted-foreground">
                    <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold">1</span>
                        <span>Profile Details</span>
                    </div>
                    <div className="flex items-center gap-2 opacity-50">
                        <span className="w-6 h-6 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center font-bold">2</span>
                        <span>Dashboard Setup</span>
                    </div>
                </div>

            </div>
        </div>
    );
}
