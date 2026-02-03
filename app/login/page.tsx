"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, CheckCircle, Mail, Lock, LayoutDashboard, PieChart, TrendingUp, Loader2, Sparkles, AlertCircle, Library } from "lucide-react";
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
            <div className="w-full lg:w-[55%] xl:w-[50%] flex flex-col items-center p-6 sm:p-12 lg:p-16 xl:p-24 relative z-10 bg-white">

                {/* Logo - Centered & Big */}
                <div className="flex flex-col items-center gap-4 mb-10 w-full">
                    <div className="bg-indigo-600 p-3 rounded-2xl shadow-lg shadow-indigo-600/20">
                        <Library className="text-white w-8 h-8" />
                    </div>
                    <span className="text-3xl font-extrabold text-slate-900 tracking-tight">Bookify</span>
                </div>

                <div className="flex-1 flex flex-col justify-center max-w-sm w-full mx-auto">

                    {/* Header - Centered */}
                    <div className="mb-8 text-center">
                        <h1 className="text-2xl font-bold text-slate-900 mb-2 tracking-tight">Welcome to Bookify</h1>
                        <p className="text-slate-500 text-sm font-medium leading-relaxed">
                            Start your financial clarity journey with Bookify.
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
                                We sent a magic sign-in link to <span className="font-bold text-slate-900">{email}</span>
                            </p>
                            <button
                                onClick={() => setView('login')}
                                className="text-sm font-bold text-indigo-600 hover:text-indigo-700 hover:underline"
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
                                    className={cn("flex-1 py-2.5 text-xs font-bold uppercase tracking-wide rounded-xl relative z-10 transition-colors", currentTab === 'login' ? "text-slate-900" : "text-slate-400 hover:text-slate-600")}
                                >
                                    Sign In
                                </button>
                                <button
                                    onClick={() => setTab('signup')}
                                    className={cn("flex-1 py-2.5 text-xs font-bold uppercase tracking-wide rounded-xl relative z-10 transition-colors", currentTab === 'signup' ? "text-slate-900" : "text-slate-400 hover:text-slate-600")}
                                >
                                    Sign Up
                                </button>
                            </div>

                            {/* Form */}
                            <form onSubmit={currentTab === 'login' ? handleLogin : handleSignUp} className="space-y-5">
                                <div className="space-y-4">
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-slate-600 ml-1 uppercase tracking-wide">Email Address</label>
                                        <div className="relative group">
                                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5 transition-colors group-focus-within:text-indigo-600" />
                                            <input
                                                type="email"
                                                required
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/10 outline-none transition-all placeholder:text-slate-400 text-sm font-semibold text-slate-900"
                                                placeholder="Enter your email"
                                            />
                                        </div>
                                    </div>

                                    {currentTab === 'login' && (
                                        <motion.div
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: 'auto' }}
                                            className="space-y-1.5"
                                        >
                                            <label className="text-xs font-bold text-slate-600 ml-1 uppercase tracking-wide">Password</label>
                                            <div className="relative group">
                                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5 transition-colors group-focus-within:text-indigo-600" />
                                                <input
                                                    type={showPassword ? "text" : "password"}
                                                    required={currentTab === 'login'}
                                                    value={password}
                                                    onChange={(e) => setPassword(e.target.value)}
                                                    className="w-full pl-11 pr-12 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/10 outline-none transition-all placeholder:text-slate-400 text-sm font-semibold text-slate-900"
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
                                    className="w-full bg-slate-900 hover:bg-black text-white font-bold py-4 rounded-xl transition-all shadow-xl shadow-slate-900/10 active:scale-[0.98] text-sm flex items-center justify-center gap-2"
                                >
                                    {isLoading ? <Loader2 className="animate-spin text-white" /> : (currentTab === 'login' ? "Sign In" : "Continue with Email")}
                                </button>
                            </form>

                            {/* Divider */}
                            <div className="relative py-6">
                                <div className="absolute inset-0 flex items-center">
                                    <span className="w-full border-t border-slate-100" />
                                </div>
                                <div className="relative flex justify-center text-[10px] font-bold uppercase tracking-widest bg-white px-4 mx-auto text-slate-400">
                                    Or continue with
                                </div>
                            </div>

                            {/* Socials */}
                            <div className="flex gap-4 justify-center">
                                <button
                                    onClick={handleGoogleLogin}
                                    className="group p-4 rounded-2xl border border-slate-100 bg-slate-50 hover:bg-white hover:border-indigo-100 hover:shadow-lg hover:shadow-indigo-500/10 transition-all cursor-pointer"
                                >
                                    <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-6 h-6 group-hover:scale-110 transition-transform" alt="Google" />
                                </button>
                                <button className="p-4 rounded-2xl border border-slate-100 bg-slate-50 shadow-sm opacity-50 cursor-not-allowed grayscale">
                                    <svg className="w-6 h-6 text-slate-900" viewBox="0 0 24 24" fill="currentColor"><path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.74 1.18 0 2.45-1.62 4.37-1.61 1.54.05 2.7.79 3.41 1.92-3.02 1.68-2.5 6.48.64 8.24-.65 1.63-1.63 3.25-3.5 5.68zm-4.78-17.7c.66-1.12 1.66-2.02 2.87-2.12.35 1.7-1.66 3.96-3.02 3.96-.34 0-.8-.09-1.22-.53-.78-1.01-.6-2.73 1.37-1.31z" /></svg>
                                </button>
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
                                    "mt-6 p-4 rounded-xl text-xs font-bold flex items-center gap-3",
                                    message.type === 'error' ? "bg-rose-50 text-rose-600 border border-rose-100" : "bg-emerald-50 text-emerald-600 border border-emerald-100"
                                )}
                            >
                                {message.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle size={16} />}
                                {message.text}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                <div className="mt-12 flex justify-between gap-6 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    <a href="#" className="hover:text-slate-600 transition-colors">Privacy</a>
                    <a href="#" className="hover:text-slate-600 transition-colors">Terms</a>
                    <span className="text-slate-300">© 2024 Bookify</span>
                </div>
            </div>

            {/* --- RIGHT PANEL (VISUALS) --- */}
            <div className="hidden lg:flex w-[45%] xl:w-[50%] bg-[#0B1121] relative overflow-hidden flex-col justify-center items-center p-12 custom-right-panel">

                {/* Subtle Grid Background */}
                <div
                    className="absolute inset-0 opacity-[0.04]"
                    style={{
                        backgroundImage: `linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)`,
                        backgroundSize: '40px 40px'
                    }}
                />

                {/* Glow Effects */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-500/10 rounded-full blur-[128px]" />

                {/* Floating Cards Container - Centered & Clustered */}
                <div className="relative w-full max-w-[500px] aspect-square flex items-center justify-center mb-12 transform scale-90 xl:scale-100">

                    {/* Card 1: Main Financial Plan (Center Top) */}
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2, duration: 0.8 }}
                        className="absolute top-[10%] left-1/2 -translate-x-1/2 w-[280px] bg-white rounded-2xl shadow-2xl p-5 z-20 border border-slate-100"
                    >
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="font-bold text-slate-800 text-sm">Financial Plan</h3>
                            <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded-md uppercase">This Month</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-full border-[6px] border-indigo-500 border-r-indigo-100 border-t-indigo-500 transform rotate-45" />
                            <div>
                                <p className="text-2xl font-extrabold text-slate-900">$2,005.45</p>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Available</p>
                            </div>
                        </div>
                        <div className="mt-6 flex gap-2">
                            <div className="h-1.5 flex-1 bg-indigo-500 rounded-full" />
                            <div className="h-1.5 w-8 bg-indigo-200 rounded-full" />
                            <div className="h-1.5 w-4 bg-orange-400 rounded-full" />
                        </div>
                    </motion.div>

                    {/* Card 2: Capital (Bottom Left) */}
                    <motion.div
                        initial={{ opacity: 0, x: -20, y: 20 }}
                        animate={{ opacity: 1, x: 0, y: 0 }}
                        transition={{ delay: 0.4, duration: 0.8 }}
                        className="absolute top-[45%] left-0 z-10 w-[300px] bg-[#1E293B]/90 backdrop-blur-xl border border-white/10 p-5 rounded-2xl shadow-2xl shadow-black/50"
                    >
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h3 className="text-white/40 text-[10px] font-bold uppercase tracking-widest">Capital</h3>
                                <p className="text-xl font-bold text-white mt-1">$17,366</p>
                            </div>
                            <div className="text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded text-[10px] font-bold">+12%</div>
                        </div>
                        <div className="space-y-3">
                            <div className="flex justify-between text-xs font-medium text-white/80 border-b border-white/5 pb-2">
                                <span>Payroll Tax</span>
                                <span className="font-mono">$1,450</span>
                            </div>
                            <button className="w-full mt-2 bg-indigo-600 hover:bg-indigo-500 transition-colors text-white text-[10px] font-bold uppercase tracking-wide py-2 rounded-lg">
                                Review Investment
                            </button>
                        </div>
                    </motion.div>

                    {/* Card 3: Future Funds (Bottom Right - Tucked) */}
                    <motion.div
                        initial={{ opacity: 0, x: 20, y: 20 }}
                        animate={{ opacity: 1, x: 0, y: 0 }}
                        transition={{ delay: 0.6, duration: 0.8 }}
                        className="absolute top-[40%] right-0 z-30 w-[260px] bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-5 border border-slate-100"
                    >
                        <h3 className="font-bold text-slate-800 text-sm mb-4">Future Funds</h3>
                        <div className="space-y-4">
                            <div>
                                <div className="flex justify-between text-[10px] font-bold uppercase text-slate-400 mb-1">
                                    <span>Tax Reserve</span>
                                    <span>2026</span>
                                </div>
                                <div className="flex items-end gap-1 mb-2">
                                    <span className="text-lg font-bold text-indigo-600">$1,900</span>
                                    <span className="text-[10px] text-slate-400 mb-1 font-bold">/ $5k</span>
                                </div>
                                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                    <div className="bg-indigo-500 w-[38%] h-full rounded-full" />
                                </div>
                            </div>
                        </div>
                    </motion.div>

                </div>

                {/* Bottom Text */}
                <div className="relative z-10 text-center">
                    <h2 className="text-3xl font-bold text-white mb-4 tracking-tight">Financial Clarity<br />Reinvented.</h2>

                    {/* Pagination Dots (Visual) */}
                    <div className="flex gap-2 justify-center mt-6">
                        <div className="w-8 h-1 bg-white rounded-full" />
                        <div className="w-8 h-1 bg-white/20 rounded-full" />
                        <div className="w-8 h-1 bg-white/20 rounded-full" />
                    </div>
                </div>

            </div>
        </div>
    );
}
