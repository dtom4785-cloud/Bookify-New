"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, CheckCircle, Lightbulb, HelpCircle, Search, Store, ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";

type OnboardingStep = 1 | 2 | 3 | 4;

const TOTAL_STEPS = 4;

const stepInfo = [
    { step: 1, title: "Your Main Goal", icon: Lightbulb, color: "bg-blue-500" },
    { step: 2, title: "Your Biggest Struggle", icon: HelpCircle, color: "bg-pink-500" },
    { step: 3, title: "How You Found Us", icon: Search, color: "bg-purple-500" },
    { step: 4, title: "Connect Shopify", icon: Store, color: "bg-green-500" },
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

    const completedSteps = currentStep - 1;
    const progressPercent = (completedSteps / TOTAL_STEPS) * 100;

    const handleNext = async () => {
        if (currentStep < 4) {
            setCurrentStep((prev) => (prev + 1) as OnboardingStep);
        } else {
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
            case 4: return true;
            default: return false;
        }
    };

    const handleCompleteOnboarding = async (shouldConnectShopify: boolean) => {
        setIsLoading(true);
        try {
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
            <aside className="w-72 bg-[#F8FAFC] border-r border-gray-100 flex-col p-8 hidden lg:flex">

                {/* Logo */}
                <div className="flex items-center gap-3 mb-12">
                    <img
                        src="https://ik.imagekit.io/o4knhlrim/Untitled_design__1_-removebg-preview.png?updatedAt=1769375711260"
                        alt="Bookify"
                        className="h-12 object-contain"
                    />
                </div>

                <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-6">Setup Progress</h2>

                {/* Progress Bar */}
                <div className="w-full h-2 bg-gray-200 rounded-full mb-8 overflow-hidden">
                    <motion.div
                        className="h-full bg-blue-500 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${progressPercent}%` }}
                        transition={{ duration: 0.4, ease: "easeOut" }}
                    />
                </div>

                {/* Steps List */}
                <nav className="flex-1 space-y-3">
                    {stepInfo.map((s) => {
                        const Icon = s.icon;
                        const isCompleted = currentStep > s.step;
                        const isCurrent = currentStep === s.step;

                        return (
                            <div
                                key={s.step}
                                className={cn(
                                    "flex items-center gap-4 p-3 rounded-xl transition-all",
                                    isCurrent ? "bg-white shadow-sm border border-gray-100" : "",
                                    !isCurrent && !isCompleted && "opacity-50"
                                )}
                            >
                                <div className={cn(
                                    "w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold transition-colors",
                                    isCompleted ? "bg-green-500 text-white" : isCurrent ? s.color + " text-white" : "bg-gray-200 text-gray-500"
                                )}>
                                    {isCompleted ? <CheckCircle size={18} /> : <Icon size={18} />}
                                </div>
                                <div className="flex-1">
                                    <span className={cn("font-semibold text-sm", isCurrent ? "text-gray-900" : "text-gray-500")}>{s.title}</span>
                                    {isCompleted && <span className="block text-xs text-green-500">Completed</span>}
                                </div>
                            </div>
                        );
                    })}
                </nav>

                <div className="mt-auto pt-6 border-t border-gray-200">
                    <p className="text-xs text-gray-400">
                        <span className="font-bold text-gray-600">{completedSteps}</span> of {TOTAL_STEPS} questions answered
                    </p>
                </div>
            </aside>

            {/* --- MAIN CONTENT --- */}
            <main className="flex-1 flex flex-col items-center justify-center p-8 lg:p-16 relative overflow-hidden">

                {/* Background Decor */}
                <div className="absolute inset-0 z-0 pointer-events-none opacity-30">
                    <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-blue-500/10 blur-[100px]" />
                    <div className="absolute bottom-[-20%] left-[-10%] w-[400px] h-[400px] rounded-full bg-pink-500/10 blur-[80px]" />
                </div>

                <div className="w-full max-w-lg relative z-10">

                    {/* Mobile Progress */}
                    <div className="lg:hidden mb-8">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-bold text-gray-600">Step {currentStep} of {TOTAL_STEPS}</span>
                            <span className="text-sm text-gray-400">{Math.round(progressPercent)}% complete</span>
                        </div>
                        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                            <motion.div
                                className="h-full bg-blue-500 rounded-full"
                                initial={{ width: 0 }}
                                animate={{ width: `${progressPercent}%` }}
                            />
                        </div>
                    </div>

                    {/* Back Button */}
                    {currentStep > 1 && (
                        <button onClick={handleBack} className="mb-6 flex items-center gap-2 text-sm font-bold text-gray-400 hover:text-gray-600 transition-colors">
                            <ChevronLeft size={18} /> Back
                        </button>
                    )}

                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentStep}
                            initial={{ opacity: 0, x: 30 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -30 }}
                            transition={{ duration: 0.3 }}
                            className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 p-8 md:p-10 border border-gray-100"
                        >
                            {currentStep === 1 && (
                                <div className="space-y-6">
                                    <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 mb-4">
                                        <Lightbulb size={28} />
                                    </div>
                                    <h1 className="text-2xl font-bold text-gray-900">What's your main goal?</h1>
                                    <p className="text-gray-500 text-sm">This helps us customize your dashboard and insights.</p>
                                    <input
                                        type="text"
                                        value={purpose}
                                        onChange={(e) => setPurpose(e.target.value)}
                                        placeholder="e.g. Automate taxes, Track profit, Reduce admin time..."
                                        className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-medium text-gray-900 placeholder:text-gray-400"
                                        autoFocus
                                    />
                                </div>
                            )}

                            {currentStep === 2 && (
                                <div className="space-y-6">
                                    <div className="w-14 h-14 bg-pink-100 rounded-2xl flex items-center justify-center text-pink-600 mb-4">
                                        <HelpCircle size={28} />
                                    </div>
                                    <h1 className="text-2xl font-bold text-gray-900">What's your biggest struggle?</h1>
                                    <p className="text-gray-500 text-sm">We'll find ways to solve it for you.</p>
                                    <input
                                        type="text"
                                        value={struggles}
                                        onChange={(e) => setStruggles(e.target.value)}
                                        placeholder="e.g. Messy spreadsheets, Confusing tax laws..."
                                        className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-medium text-gray-900 placeholder:text-gray-400"
                                        autoFocus
                                    />
                                </div>
                            )}

                            {currentStep === 3 && (
                                <div className="space-y-6">
                                    <div className="w-14 h-14 bg-purple-100 rounded-2xl flex items-center justify-center text-purple-600 mb-4">
                                        <Search size={28} />
                                    </div>
                                    <h1 className="text-2xl font-bold text-gray-900">How did you find us?</h1>
                                    <p className="text-gray-500 text-sm">Just curious. It helps us grow!</p>
                                    <select
                                        value={source}
                                        onChange={(e) => setSource(e.target.value)}
                                        className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-medium text-gray-900 cursor-pointer appearance-none"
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
                                    <div className="w-20 h-20 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-4 text-green-600">
                                        <Store size={40} />
                                    </div>
                                    <h1 className="text-2xl font-bold text-gray-900">Connect Shopify Store</h1>
                                    <p className="text-gray-500 text-sm max-w-sm mx-auto">
                                        Sync your orders, products, and fees automatically. This is optional.
                                    </p>
                                    <input
                                        type="text"
                                        value={shopifyDomain}
                                        onChange={(e) => setShopifyDomain(e.target.value)}
                                        placeholder="your-store.myshopify.com"
                                        className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-green-500 focus:ring-4 focus:ring-green-500/20 outline-none transition-all font-medium text-center"
                                    />
                                </div>
                            )}

                            {/* Action Button */}
                            <button
                                onClick={handleNext}
                                disabled={!canProceed() || isLoading}
                                className={cn(
                                    "w-full mt-8 font-bold py-4 rounded-xl transition-all shadow-lg active:scale-[0.99] flex items-center justify-center gap-2",
                                    currentStep === 4
                                        ? "bg-green-500 hover:bg-green-600 text-white shadow-green-500/20"
                                        : "bg-blue-500 hover:bg-blue-600 text-white shadow-blue-500/20",
                                    (!canProceed() || isLoading) && "opacity-50 cursor-not-allowed"
                                )}
                            >
                                {isLoading ? "Loading..." : currentStep === 4 ? (shopifyDomain ? "Connect & Finish" : "Skip & Finish") : <>Next <ArrowRight size={18} /></>}
                            </button>

                            {currentStep === 4 && shopifyDomain && (
                                <button
                                    onClick={() => handleCompleteOnboarding(false)}
                                    className="w-full text-gray-400 hover:text-gray-600 font-bold py-3 text-sm transition-colors mt-2"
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
