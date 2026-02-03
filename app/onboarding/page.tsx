"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, CheckCircle, Sparkles, Store, HelpCircle, Search, Lightbulb, ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";

type OnboardingStep = 1 | 2 | 3 | 4; // 1: Goal, 2: Struggle, 3: Source, 4: Shopify

const TOTAL_STEPS = 4;

const stepInfo = [
    { step: 1, title: "Your Main Goal", icon: Lightbulb },
    { step: 2, title: "Your Biggest Struggle", icon: HelpCircle },
    { step: 3, title: "How You Found Us", icon: Search },
    { step: 4, title: "Connect Shopify", icon: Store },
];

export default function OnboardingPage() {
    const router = useRouter();
    const [currentStep, setCurrentStep] = useState<OnboardingStep>(1);
    const [isLoading, setIsLoading] = useState(false);

    // Form State
    const [purpose, setPurpose] = useState("");
    const [struggles, setStruggles] = useState("");
    const [source, setSource] = useState("");
    const [shopifyDomain, setShopifyDomain] = useState("");

    const progress = ((currentStep - 1) / (TOTAL_STEPS - 1)) * 100;

    const handleNext = async () => {
        if (currentStep < 4) {
            setCurrentStep((prev) => (prev + 1) as OnboardingStep);
        } else {
            // Final step: complete onboarding
            await handleCompleteOnboarding(!!shopifyDomain);
        }
    };

    const handleBack = () => {
        if (currentStep > 1) {
            setCurrentStep((prev) => (prev - 1) as OnboardingStep);
        }
    };

    const canProceed = () => {
        switch (currentStep) {
            case 1: return purpose.trim().length > 0;
            case 2: return struggles.trim().length > 0;
            case 3: return source.trim().length > 0;
            case 4: return true; // Shopify is optional
            default: return false;
        }
    };

    const handleCompleteOnboarding = async (shouldConnectShopify: boolean) => {
        setIsLoading(true);
        try {
            // Save answers and mark onboarding complete
            const { error } = await supabase.auth.updateUser({
                data: {
                    onboarding_completed: true,
                    onboarding_answers: { purpose, struggles, source }
                }
            });

            if (error) throw error;

            if (shouldConnectShopify && shopifyDomain) {
                let domain = shopifyDomain.trim();
                if (!domain.includes('.')) domain += '.myshopify.com';
                window.location.href = `/api/shopify/connect?shop=${domain}`;
            } else {
                router.push("/dashboard");
                router.refresh();
            }
        } catch (error) {
            console.error("Error completing onboarding:", error);
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-white font-sans">

            {/* --- LEFT SIDEBAR: Progress --- */}
            <aside className="hidden lg:flex w-80 bg-slate-50 border-r border-slate-100 flex-col p-8">

                <div className="flex items-center gap-3 mb-12">
                    <div className="bg-indigo-600 p-2 rounded-xl">
                        <Sparkles className="text-white w-5 h-5" />
                    </div>
                    <span className="text-xl font-bold text-slate-900">Bookify</span>
                </div>

                <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-6">Setup Progress</h2>

                {/* Progress Bar */}
                <div className="w-full h-2 bg-slate-200 rounded-full mb-8 overflow-hidden">
                    <motion.div
                        className="h-full bg-indigo-600 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 0.4, ease: "easeOut" }}
                    />
                </div>

                {/* Steps List */}
                <nav className="flex-1 space-y-3">
                    {stepInfo.map((s) => (
                        <div
                            key={s.step}
                            className={cn(
                                "flex items-center gap-4 p-3 rounded-xl transition-all",
                                currentStep === s.step ? "bg-white shadow-sm border border-slate-100" : "opacity-60",
                                currentStep > s.step && "opacity-100"
                            )}
                        >
                            <div className={cn(
                                "w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold",
                                currentStep > s.step ? "bg-emerald-500 text-white" : currentStep === s.step ? "bg-indigo-600 text-white" : "bg-slate-200 text-slate-500"
                            )}>
                                {currentStep > s.step ? <CheckCircle size={18} /> : s.step}
                            </div>
                            <span className={cn("font-semibold text-sm", currentStep === s.step ? "text-slate-900" : "text-slate-500")}>{s.title}</span>
                        </div>
                    ))}
                </nav>

                <p className="text-xs text-slate-400 mt-auto">Step {currentStep} of {TOTAL_STEPS}</p>
            </aside>

            {/* --- MAIN CONTENT --- */}
            <main className="flex-1 flex flex-col items-center justify-center p-8 lg:p-16 relative overflow-hidden">

                {/* Background */}
                <div className="absolute inset-0 z-0 pointer-events-none opacity-40">
                    <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-indigo-500/10 blur-[120px]" />
                    <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-purple-500/10 blur-[100px]" />
                </div>

                <div className="w-full max-w-lg relative z-10">

                    {/* Back Button (Mobile & when step > 1) */}
                    {currentStep > 1 && (
                        <button onClick={handleBack} className="mb-8 flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-slate-600 transition-colors">
                            <ChevronLeft size={18} /> Back
                        </button>
                    )}

                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentStep}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.3 }}
                            className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 p-8 md:p-10 border border-slate-100"
                        >
                            {currentStep === 1 && (
                                <div className="space-y-6">
                                    <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 mb-6">
                                        <Lightbulb size={28} />
                                    </div>
                                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">What's your main goal?</h1>
                                    <p className="text-slate-500 text-sm">This helps us customize your dashboard and insights.</p>
                                    <input
                                        type="text"
                                        value={purpose}
                                        onChange={(e) => setPurpose(e.target.value)}
                                        placeholder="e.g. Automate taxes, Track profit..."
                                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-medium text-slate-900 placeholder:text-slate-400"
                                        autoFocus
                                    />
                                </div>
                            )}

                            {currentStep === 2 && (
                                <div className="space-y-6">
                                    <div className="w-14 h-14 bg-rose-50 rounded-2xl flex items-center justify-center text-rose-500 mb-6">
                                        <HelpCircle size={28} />
                                    </div>
                                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">What's your biggest struggle?</h1>
                                    <p className="text-slate-500 text-sm">We'll find ways to solve it for you.</p>
                                    <input
                                        type="text"
                                        value={struggles}
                                        onChange={(e) => setStruggles(e.target.value)}
                                        placeholder="e.g. Messy spreadsheets, Confusing tax laws..."
                                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-medium text-slate-900 placeholder:text-slate-400"
                                        autoFocus
                                    />
                                </div>
                            )}

                            {currentStep === 3 && (
                                <div className="space-y-6">
                                    <div className="w-14 h-14 bg-sky-50 rounded-2xl flex items-center justify-center text-sky-500 mb-6">
                                        <Search size={28} />
                                    </div>
                                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">How did you find us?</h1>
                                    <p className="text-slate-500 text-sm">Just curious. It helps us grow!</p>
                                    <select
                                        value={source}
                                        onChange={(e) => setSource(e.target.value)}
                                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-medium text-slate-900 cursor-pointer appearance-none"
                                    >
                                        <option value="" disabled>Select an option</option>
                                        <option value="google">Google Search</option>
                                        <option value="social">Social Media</option>
                                        <option value="friend">Referral / Friend</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>
                            )}

                            {currentStep === 4 && (
                                <div className="space-y-6 text-center">
                                    <div className="w-20 h-20 bg-[#95BF47]/10 rounded-2xl flex items-center justify-center mx-auto mb-4 text-[#95BF47]">
                                        <Store size={40} />
                                    </div>
                                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Connect Shopify Store</h1>
                                    <p className="text-slate-500 text-sm max-w-sm mx-auto">
                                        Sync your orders, products, and fees automatically. This is optional.
                                    </p>
                                    <input
                                        type="text"
                                        value={shopifyDomain}
                                        onChange={(e) => setShopifyDomain(e.target.value)}
                                        placeholder="your-store.myshopify.com"
                                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#95BF47] focus:ring-4 focus:ring-[#95BF47]/20 outline-none transition-all font-medium text-center"
                                    />
                                </div>
                            )}

                            {/* Action Button */}
                            <button
                                onClick={handleNext}
                                disabled={!canProceed() || isLoading}
                                className={cn(
                                    "w-full mt-8 font-bold py-4 rounded-xl transition-all shadow-lg active:scale-[0.99] flex items-center justify-center gap-2",
                                    currentStep === 4 && shopifyDomain
                                        ? "bg-[#95BF47] hover:bg-[#86ad3f] text-white shadow-[#95BF47]/20"
                                        : "bg-slate-900 hover:bg-black text-white shadow-slate-900/20",
                                    (!canProceed() || isLoading) && "opacity-50 cursor-not-allowed"
                                )}
                            >
                                {isLoading ? "Loading..." : currentStep === 4 ? (shopifyDomain ? "Connect & Finish" : "Skip & Finish") : <>Next <ArrowRight size={18} /></>}
                            </button>

                            {currentStep === 4 && shopifyDomain && (
                                <button
                                    onClick={() => handleCompleteOnboarding(false)}
                                    className="w-full text-slate-400 hover:text-slate-600 font-bold py-3 text-sm transition-colors mt-2"
                                >
                                    Skip for now
                                </button>
                            )}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </main>
        </div>
    );
}
