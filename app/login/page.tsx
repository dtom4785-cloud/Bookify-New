"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, CheckCircle, Mail, Lock, LayoutDashboard, PieChart, TrendingUp, Loader2, Sparkles, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

type AuthView = 'login' | 'signup' | 'magic-link-sent';

export default function LoginPage() {
    const router = useRouter();
    const [view, setView] = useState<AuthView>('login');
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [message, setMessage] = useState<{ type: 'error' | 'success', text: string } | null>(null);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setMessage(null);

        try {
            const { error } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (error) throw error;

            router.push("/");
            router.refresh();
        } catch (error: any) {
            setMessage({ type: 'error', text: error.message });
            setIsLoading(false);
        }
    };

    const handleSignUp = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setMessage(null);

        try {
            // Use Magic Link (OTP) for Sign Up/Get Started
            const { error } = await supabase.auth.signInWithOtp({
                email,
                options: {
                    emailRedirectTo: `${window.location.origin}/api/auth/callback`,
                },
            });

            if (error) throw error;

            setView('magic-link-sent');
        } catch (error: any) {
            setMessage({ type: 'error', text: error.message });
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleLogin = async () => {
        setIsLoading(true);
        setMessage(null);
        try {
            const { error } = await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo: `${window.location.origin}/api/auth/callback`,
                    queryParams: { access_type: 'offline', prompt: 'consent' }
                },
            });
            if (error) throw error;
        } catch (err: any) {
            setMessage({ type: 'error', text: err.message });
            setIsLoading(false);
        }
    };

    // Toggle Wrapper to handle visual state
    const currentTab = view === 'signup' ? 'signup' : 'login';
    const setTab = (tab: 'login' | 'signup') => {
        setMessage(null);
        if (view === 'magic-link-sent') {
            setView(tab);
        } else {
            setView(tab);
        }
    };

    return (
        <div className="min-h-screen w-full flex bg-white font-sans selection:bg-indigo-100 selection:text-indigo-900">

            {/* --- LEFT PANEL (FORM) --- */}
            <div className="w-full lg:w-[55%] xl:w-[50%] flex flex-col p-6 sm:p-12 lg:p-16 xl:p-24 relative z-10">

                {/* Logo */}
                <div className="flex items-center gap-2.5 mb-12">
                    <div className="bg-indigo-600 p-1.5 rounded-lg">
                        <Sparkles className="text-white w-5 h-5" />
                    </div>
                    <span className="text-xl font-bold text-slate-900 tracking-tight">Bookify</span>
                </div>

                <div className="flex-1 flex flex-col justify-center max-w-md w-full mx-auto">

                    {/* Header */}
                    <div className="mb-8 text-center sm:text-left">
                        <h1 className="text-3xl font-bold text-slate-900 mb-3 tracking-tight">Welcome to Bookify</h1>
                        <p className="text-slate-500 text-sm leading-relaxed">
                            Start your financial clarity journey with Bookify by signing in or creating a new account.
                        </p>
                    </div>

                    {/* Magic Link Sent View */}
                    {view === 'magic-link-sent' ? (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="text-center py-12 bg-slate-50 rounded-3xl border border-slate-100"
                        >
                            <div className="w-16 h-16 bg-white shadow-sm rounded-2xl flex items-center justify-center mx-auto mb-6 text-indigo-600 border border-slate-100">
                                <Mail size={28} />
                            </div>
                            <h2 className="text-xl font-bold text-slate-900 mb-2">Check your inbox</h2>
                            <p className="text-slate-500 text-sm mb-8 px-8">
                                We sent a magic sign-in link to <span className="font-semibold text-slate-900">{email}</span>
                            </p>
                            <button
                                onClick={() => setView('login')}
                                className="text-sm font-medium text-indigo-600 hover:text-indigo-700 hover:underline"
                            >
                                Back to Sign In
                            </button>
                        </motion.div>
                    ) : (
                        <>
                            {/* Toggle Sign In / Sign Up */}
                            <div className="bg-slate-100 p-1.5 rounded-2xl flex items-center mb-8 relative">
                                <motion.div
                                    className="absolute left-1.5 top-1.5 bottom-1.5 bg-white rounded-xl shadow-sm z-0"
                                    initial={false}
                                    animate={{
                                        width: '50%',
                                        x: currentTab === 'login' ? '0%' : '96%' // small offset adjustment
                                    }}
                                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                />
                                <button
                                    onClick={() => setTab('login')}
                                    className={cn("flex-1 py-2.5 text-sm font-semibold rounded-xl relative z-10 transition-colors", currentTab === 'login' ? "text-slate-900" : "text-slate-500 hover:text-slate-700")}
                                >
                                    Sign In
                                </button>
                                <button
                                    onClick={() => setTab('signup')}
                                    className={cn("flex-1 py-2.5 text-sm font-semibold rounded-xl relative z-10 transition-colors", currentTab === 'signup' ? "text-slate-900" : "text-slate-500 hover:text-slate-700")}
                                >
                                    Sign Up
                                </button>
                            </div>

                            {/* Form */}
                            <form onSubmit={currentTab === 'login' ? handleLogin : handleSignUp} className="space-y-6">
                                <div className="space-y-4">
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-semibold text-slate-500 ml-1">Email Address</label>
                                        <div className="relative group">
                                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5 transition-colors group-focus-within:text-indigo-500" />
                                            <input
                                                type="email"
                                                required
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                className="w-full pl-11 pr-4 py-3.5 bg-white border border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all placeholder:text-slate-300 text-sm font-medium text-slate-900"
                                                placeholder="Enter your email address"
                                            />
                                        </div>
                                    </div>

                                    {currentTab === 'login' && (
                                        <motion.div
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: 'auto' }}
                                            className="space-y-1.5"
                                        >
                                            <label className="text-xs font-semibold text-slate-500 ml-1">Password</label>
                                            <div className="relative group">
                                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5 transition-colors group-focus-within:text-indigo-500" />
                                                <input
                                                    type={showPassword ? "text" : "password"}
                                                    required={currentTab === 'login'}
                                                    value={password}
                                                    onChange={(e) => setPassword(e.target.value)}
                                                    className="w-full pl-11 pr-12 py-3.5 bg-white border border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all placeholder:text-slate-300 text-sm font-medium text-slate-900"
                                                    placeholder="Enter your password"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                                >
                                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                                </button>
                                            </div>
                                        </motion.div>
                                    )}
                                </div>

                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="w-full bg-[#0F172A] hover:bg-slate-800 text-white font-bold py-4 rounded-xl transition-all shadow-xl shadow-slate-900/10 active:scale-[0.98] text-sm flex items-center justify-center gap-2"
                                >
                                    {isLoading ? <Loader2 className="animate-spin text-white" /> : (currentTab === 'login' ? "Sign In" : "Continue with Email")}
                                </button>
                            </form>

                            {/* Divider */}
                            <div className="relative py-8">
                                <div className="absolute inset-0 flex items-center">
                                    <span className="w-full border-t border-slate-100" />
                                </div>
                                <div className="relative flex justify-center text-xs uppercase bg-white px-4 mx-auto text-slate-400 font-medium">
                                    Or continue with
                                </div>
                            </div>

                            {/* Socials */}
                            <div className="flex gap-4 justify-center">
                                <button
                                    onClick={handleGoogleLogin}
                                    className="p-3.5 rounded-2xl border border-slate-100 hover:bg-slate-50 transition-colors shadow-sm cursor-pointer"
                                >
                                    <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-6 h-6" alt="Google" />
                                </button>
                                <button className="p-3.5 rounded-2xl border border-slate-100 hover:bg-slate-50 transition-colors shadow-sm opacity-50 cursor-not-allowed">
                                    <svg className="w-6 h-6 text-slate-900" viewBox="0 0 24 24" fill="currentColor"><path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.74 1.18 0 2.45-1.62 4.37-1.61 1.54.05 2.7.79 3.41 1.92-3.02 1.68-2.5 6.48.64 8.24-.65 1.63-1.63 3.25-3.5 5.68zm-4.78-17.7c.66-1.12 1.66-2.02 2.87-2.12.35 1.7-1.66 3.96-3.02 3.96-.34 0-.8-.09-1.22-.53-.78-1.01-.6-2.73 1.37-1.31z" /></svg>
                                </button>
                                {/* Mock Facebook/X purely visual as in design */}
                            </div>
                        </>
                    )}

                    {/* Feedback Messages */}
                    <AnimatePresence>
                        {message && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                                className={cn(
                                    "mt-6 p-4 rounded-xl text-sm font-medium flex items-center gap-3",
                                    message.type === 'error' ? "bg-rose-50 text-rose-600 border border-rose-100" : "bg-emerald-50 text-emerald-600 border border-emerald-100"
                                )}
                            >
                                {message.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle size={18} />}
                                {message.text}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                <div className="mt-12 flex justify-between text-xs text-slate-400">
                    <p>Copyright © Bookify, All Rights Reserved</p>
                    <div className="space-x-4">
                        <a href="#" className="hover:text-slate-600">Privacy Policy</a>
                        <a href="#" className="hover:text-slate-600">Terms</a>
                    </div>
                </div>
            </div>

            {/* --- RIGHT PANEL (VISUALS) --- */}
            <div className="hidden lg:flex w-[45%] xl:w-[50%] bg-[#0B1121] relative overflow-hidden flex-col justify-end p-12 custom-right-panel">

                {/* Subtle Grid Background */}
                <div
                    className="absolute inset-0 opacity-[0.03]"
                    style={{
                        backgroundImage: `linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)`,
                        backgroundSize: '40px 40px'
                    }}
                />

                {/* Glow Effects */}
                <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-indigo-500/20 rounded-full blur-[128px]" />
                <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-purple-500/10 rounded-full blur-[128px]" />

                {/* Floating Cards Container */}
                <div className="relative z-10 w-full max-w-lg mx-auto h-[600px]">

                    {/* Card 1: Detailed Stats (Bottom Right) */}
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2, duration: 0.8 }}
                        className="absolute bottom-32 right-[-20px] w-[340px] bg-white/10 backdrop-blur-md border border-white/10 p-5 rounded-2xl shadow-2xl shadow-black/40"
                    >
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h3 className="text-white/60 text-xs font-medium uppercase tracking-wider">Capital Allocations</h3>
                                <p className="text-2xl font-bold text-white mt-1">$17,366.00</p>
                            </div>
                            <div className="text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded text-xs font-bold">+12%</div>
                        </div>
                        <div className="space-y-3">
                            <div className="flex justify-between text-sm text-white/80 border-b border-white/5 pb-2">
                                <span>AWS Infrastructure</span>
                                <span className="font-mono">$1,200</span>
                            </div>
                            <div className="flex justify-between text-sm text-white/80 border-b border-white/5 pb-2">
                                <span>Stripe Fees</span>
                                <span className="font-mono">$720</span>
                            </div>
                            <div className="flex justify-between text-sm text-white/80">
                                <span>Payroll Tax</span>
                                <span className="font-mono">$1,450</span>
                            </div>
                        </div>
                        <button className="w-full mt-5 bg-white/10 hover:bg-white/20 transition-colors text-white text-xs font-semibold py-2.5 rounded-lg">
                            Review Investment
                        </button>
                    </motion.div>

                    {/* Card 2: Financial Plan (Top Center) */}
                    <motion.div
                        initial={{ opacity: 0, y: -40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4, duration: 0.8 }}
                        className="absolute top-12 left-10 w-[300px] bg-white rounded-2xl shadow-2xl p-5 z-20"
                    >
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="font-bold text-slate-800 text-sm">Financial Plan</h3>
                            <span className="text-[10px] text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">This Month</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 rounded-full border-4 border-indigo-500 border-r-indigo-200 border-t-indigo-500 transform rotate-45" />
                            <div>
                                <p className="text-2xl font-bold text-slate-900">$2,005.45</p>
                                <p className="text-xs text-slate-500">Available Balance</p>
                            </div>
                        </div>
                        <div className="mt-6 flex gap-2">
                            <div className="h-1.5 flex-1 bg-indigo-500 rounded-full" />
                            <div className="h-1.5 w-8 bg-indigo-200 rounded-full" />
                            <div className="h-1.5 w-4 bg-orange-400 rounded-full" />
                        </div>
                    </motion.div>

                    {/* Card 3: Future Funds (Middle Right - Behind) */}
                    <motion.div
                        initial={{ opacity: 0, x: 40 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.6, duration: 0.8 }}
                        className="absolute top-48 right-0 w-[280px] bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-5 z-10 opacity-90 scale-95"
                    >
                        <h3 className="font-bold text-slate-800 text-sm mb-4">Future Funds</h3>
                        <div className="space-y-4">
                            <div>
                                <div className="flex justify-between text-xs mb-1">
                                    <span className="font-semibold text-slate-700">Tax Reserve</span>
                                    <span className="text-slate-500">Apr 08, 2026</span>
                                </div>
                                <div className="flex items-end gap-1 mb-1">
                                    <span className="text-lg font-bold text-indigo-600">$1,900</span>
                                    <span className="text-xs text-slate-400 mb-1">/ $5,000</span>
                                </div>
                                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                    <div className="bg-indigo-500 w-[38%] h-full rounded-full" />
                                </div>
                            </div>
                        </div>
                    </motion.div>

                </div>

                {/* Bottom Text */}
                <div className="relative z-10 text-center mb-12">
                    <div className="bg-white/10 w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-6 backdrop-blur-sm border border-white/10">
                        <Sparkles className="text-white w-6 h-6" />
                    </div>
                    <h2 className="text-3xl font-bold text-white mb-4">A Unified Hub for Smarter<br />Financial Decision-Making</h2>
                    <p className="text-indigo-200 text-sm max-w-md mx-auto leading-relaxed opacity-80">
                        Bookify empowers you with a unified financial command center—delivering deep insights and a 360° view of your entire economic world.
                    </p>

                    {/* Pagination Dots (Visual) */}
                    <div className="flex gap-2 justify-center mt-8">
                        <div className="w-12 h-1.5 bg-white rounded-full" />
                        <div className="w-12 h-1.5 bg-white/20 rounded-full" />
                        <div className="w-12 h-1.5 bg-white/20 rounded-full" />
                    </div>
                </div>

            </div>
        </div>
    );
}
