"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, CheckCircle, Sparkles, Store, Building2, HelpCircle, Search, Lightbulb } from "lucide-react";
import { cn } from "@/lib/utils";

type Step = 'questions' | 'connect-shopify';

export default function OnboardingPage() {
    const router = useRouter();
    const [step, setStep] = useState<Step>('questions');
    const [isLoading, setIsLoading] = useState(false);

    // Form State
    const [purpose, setPurpose] = useState("");
    const [struggles, setStruggles] = useState("");
    const [source, setSource] = useState("");
    const [shopifyDomain, setShopifyDomain] = useState("");

    const handleSaveQuestions = async () => {
        if (!purpose || !struggles || !source) return; // Simple validation
        setIsLoading(true);

        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error("No user found");

            // Update user metadata with answers
            const { error } = await supabase.auth.updateUser({
                data: {
                    onboarding_answers: {
                        purpose,
                        struggles,
                        source
                    }
                }
            });

            if (error) throw error;

            setStep('connect-shopify');
        } catch (error) {
            console.error("Error saving onboarding data:", error);
            // Handle error (toast or alert)
        } finally {
            setIsLoading(false);
        }
    };

    const handleCompleteOnboarding = async (shouldConnectShopify: boolean) => {
        setIsLoading(true);
        try {
            // Mark onboarding as complete
            const { error } = await supabase.auth.updateUser({
                data: {
                    onboarding_completed: true
                }
            });

            if (error) throw error;

            if (shouldConnectShopify && shopifyDomain) {
                // Redirect to Shopify Connect
                // Validate domain format vaguely
                let domain = shopifyDomain.trim();
                if (!domain.includes('.')) domain += '.myshopify.com';

                // Use the API route which handles the redirect logic
                window.location.href = `/api/shopify/connect?shop=${domain}`;
            } else {
                // Go to Dashboard
                router.push("/dashboard");
                router.refresh();
            }
        } catch (error) {
            console.error("Error completing onboarding:", error);
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans">
            {/* Background Decor */}
            <div className="absolute inset-0 z-0 pointer-events-none opacity-40">
                <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-indigo-500/10 blur-[120px]" />
                <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-purple-500/10 blur-[100px]" />
            </div>

            <div className="w-full max-w-2xl relative z-10">
                {/* Header */}
                <div className="text-center mb-12">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/20 mb-6">
                        <Sparkles size={24} />
                    </div>
                    <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4 tracking-tight">
                        {step === 'questions' ? "Let's customize your experience" : "Connect your store"}
                    </h1>
                    <p className="text-slate-500 text-lg max-w-lg mx-auto">
                        {step === 'questions'
                            ? "Help us understand your financial goals so we can tailor Bookify to your needs."
                            : "Integrate directly with Shopify to automate your bookkeeping instantly."}
                    </p>
                </div>

                <AnimatePresence mode="wait">
                    {step === 'questions' ? (
                        <motion.div
                            key="questions"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 p-8 md:p-10 border border-slate-100"
                        >
                            <div className="space-y-8">
                                <div className="space-y-3">
                                    <label className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-slate-600">
                                        <Lightbulb size={16} className="text-indigo-500" />
                                        Main Goal
                                    </label>
                                    <input
                                        type="text"
                                        value={purpose}
                                        onChange={(e) => setPurpose(e.target.value)}
                                        placeholder="e.g. Automate taxes, Track profit, Reduce admin time..."
                                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-medium text-slate-900 placeholder:text-slate-400"
                                    />
                                </div>

                                <div className="space-y-3">
                                    <label className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-slate-600">
                                        <HelpCircle size={16} className="text-indigo-500" />
                                        Biggest Struggle
                                    </label>
                                    <input
                                        type="text"
                                        value={struggles}
                                        onChange={(e) => setStruggles(e.target.value)}
                                        placeholder="e.g. Messy spreadsheets, Confusing tax laws..."
                                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-medium text-slate-900 placeholder:text-slate-400"
                                    />
                                </div>

                                <div className="space-y-3">
                                    <label className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-slate-600">
                                        <Search size={16} className="text-indigo-500" />
                                        How did you find us?
                                    </label>
                                    <select
                                        value={source}
                                        onChange={(e) => setSource(e.target.value)}
                                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-medium text-slate-900 cursor-pointer appearance-none"
                                    >
                                        <option value="" disabled>Select an option</option>
                                        <option value="google">Google Search</option>
                                        <option value="social">Social Media (Twitter, LinkedIn, etc.)</option>
                                        <option value="friend">Referral / Friend</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>

                                <button
                                    onClick={handleSaveQuestions}
                                    disabled={!purpose || !struggles || !source || isLoading}
                                    className="w-full bg-slate-900 hover:bg-black text-white font-bold py-4 rounded-xl transition-all shadow-lg hover:shadow-xl active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-4"
                                >
                                    {isLoading ? "Saving..." : <>Next Step <ArrowRight size={18} /></>}
                                </button>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="connect"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 p-8 md:p-10 border border-slate-100 text-center"
                        >
                            <div className="w-20 h-20 bg-[#95BF47]/10 rounded-2xl flex items-center justify-center mx-auto mb-6 text-[#95BF47]">
                                <Store size={40} />
                            </div>

                            <h2 className="text-xl font-bold text-slate-900 mb-2">Connect Shopify Store</h2>
                            <p className="text-slate-500 mb-8 max-w-sm mx-auto">
                                Enter your store domain to sync your orders, products, and fees automatically.
                            </p>

                            <div className="max-w-sm mx-auto space-y-4">
                                <div className="relative">
                                    <input
                                        type="text"
                                        value={shopifyDomain}
                                        onChange={(e) => setShopifyDomain(e.target.value)}
                                        placeholder="your-store.myshopify.com"
                                        className="w-full pl-4 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#95BF47] focus:ring-4 focus:ring-[#95BF47]/20 outline-none transition-all font-medium text-center"
                                    />
                                </div>

                                <button
                                    onClick={() => handleCompleteOnboarding(true)}
                                    disabled={!shopifyDomain || isLoading}
                                    className="w-full bg-[#95BF47] hover:bg-[#86ad3f] text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-[#95BF47]/20 active:scale-[0.99] flex items-center justify-center gap-2"
                                >
                                    {isLoading ? "Connecting..." : "Connect Shop"}
                                </button>

                                <button
                                    onClick={() => handleCompleteOnboarding(false)}
                                    className="w-full text-slate-400 hover:text-slate-600 font-bold py-3 text-sm transition-colors"
                                >
                                    Skip for now
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <div className="absolute bottom-6 left-0 w-full text-center">
                <div className="flex justify-center gap-2 mb-2">
                    <div className={cn("w-2 h-2 rounded-full transition-colors", step === 'questions' ? "bg-indigo-600" : "bg-slate-200")} />
                    <div className={cn("w-2 h-2 rounded-full transition-colors", step === 'connect-shopify' ? "bg-indigo-600" : "bg-slate-200")} />
                </div>
            </div>
        </div>
    );
}
