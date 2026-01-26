"use client";

import { useState } from "react";
import { GlassCard } from "@/components/ui/glass-card";
import { GlassButton } from "@/components/ui/glass-button";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { Loader2, Check, Eye, EyeOff, ArrowLeft, Mail, ArrowUpRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

type AuthView = 'login' | 'signup' | 'forgot';

export default function LoginPage() {
    const [view, setView] = useState<AuthView>('signup'); // Default to Sign Up as per image "Get Started"
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [fullName, setFullName] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [showPassword, setShowPassword] = useState(false);
    const router = useRouter();

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);
        setSuccess(null);

        try {
            if (view === 'login') {
                const { error } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                });
                if (error) throw error;
                router.push("/");
                router.refresh();
            } else if (view === 'signup') {
                const { data, error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        data: {
                            full_name: fullName,
                        },
                        emailRedirectTo: `${window.location.origin}/auth/callback`,
                    },
                });
                if (error) throw error;

                if (data?.user && !data?.session) {
                    setSuccess("Account created successfully! Please check your email to confirm your registration.");
                    setIsLoading(false);
                    return;
                }
                router.push("/");
                router.refresh();
            } else if (view === 'forgot') {
                const { error } = await supabase.auth.resetPasswordForEmail(email, {
                    redirectTo: `${window.location.origin}/auth/callback?next=/settings/reset-password`,
                });
                if (error) throw error;
                setSuccess("Password reset link sent! Check your email.");
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleLogin = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const { error } = await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo: `${window.location.origin}/auth/callback`,
                    queryParams: {
                        access_type: 'offline',
                        prompt: 'consent',
                    }
                },
            });
            if (error) {
                setError(error.message);
                setIsLoading(false);
            }
        } catch (err: any) {
            setError(err.message || "An error occurred");
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">

            {/* LEFT SIDE - FORM */}
            <div className="flex flex-col justify-center px-8 sm:px-16 lg:px-24 py-12 bg-white dark:bg-zinc-950">
                <div className="w-full max-w-md mx-auto space-y-8">

                    {/* Logo Area */}
                    <div className="flex items-center gap-2 mb-8">
                        <img src="/logo-new.png" alt="Bookify" className="h-40 w-auto object-contain" />
                    </div>

                    <div className="space-y-2">
                        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                            {view === 'login' ? "Welcome Back" : view === 'signup' ? "Get Started Now" : "Reset Password"}
                        </h1>
                        <p className="text-muted-foreground text-sm">
                            {view === 'login' ? "Enter your details to access your account." :
                                view === 'signup' ? "Discover the power of AI bookkeeping to enhance business efficiency." :
                                    "Enter your email to receive a password reset link."}
                        </p>
                    </div>

                    {/* Social Buttons (Only for Login/Signup) */}
                    {view !== 'forgot' && (
                        <div className="grid grid-cols-2 gap-4">
                            <button
                                onClick={handleGoogleLogin}
                                disabled={isLoading}
                                className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-gray-200 dark:border-zinc-800 hover:bg-gray-50 dark:hover:bg-zinc-900 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isLoading ? <Loader2 size={16} className="animate-spin" /> : <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-5 h-5" alt="Google" />}
                                {view === 'login' ? 'Sign in' : 'Sign up'} with Google
                            </button>
                            <button className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-gray-200 dark:border-zinc-800 hover:bg-gray-50 dark:hover:bg-zinc-900 transition-colors text-sm font-medium opacity-50 cursor-not-allowed">
                                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.74 1.18 0 2.45-1.62 4.37-1.61 1.54.05 2.7.79 3.41 1.92-3.02 1.68-2.5 6.48.64 8.24-.65 1.63-1.63 3.25-3.5 5.68zm-4.78-17.7c.66-1.12 1.66-2.02 2.87-2.12.35 1.7-1.66 3.96-3.02 3.96-.34 0-.8-.09-1.22-.53-.78-1.01-.6-2.73 1.37-1.31z" /></svg>
                                {view === 'login' ? 'Sign in' : 'Sign up'} with Apple
                            </button>
                        </div>
                    )}

                    {view !== 'forgot' && (
                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <span className="w-full border-t border-gray-200 dark:border-zinc-800" />
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                                <span className="bg-white dark:bg-zinc-950 px-2 text-muted-foreground">Or</span>
                            </div>
                        </div>
                    )}

                    <AnimatePresence>
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                                className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-3 rounded-lg text-sm border border-red-200 dark:border-red-900/30 flex items-center gap-2"
                            >
                                <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
                                {error}
                            </motion.div>
                        )}
                        {success && (
                            <motion.div
                                initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                                className="bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 p-3 rounded-lg text-sm border border-green-200 dark:border-green-900/30 flex items-center gap-2"
                            >
                                <Check size={16} />
                                {success}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <form onSubmit={handleAuth} className="space-y-5">
                        {view === 'signup' && (
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Name</label>
                                <input
                                    type="text"
                                    required
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-zinc-800 bg-transparent focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none text-sm placeholder:text-gray-400"
                                    placeholder="Enter your name"
                                />
                            </div>
                        )}

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-zinc-800 bg-transparent focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none text-sm placeholder:text-gray-400"
                                placeholder="name@company.com"
                            />
                        </div>

                        {view !== 'forgot' && (
                            <div className="space-y-2">
                                <div className="flex justify-between items-center">
                                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Password</label>
                                    {view === 'login' && <button type="button" onClick={() => setView('forgot')} className="text-xs text-blue-600 hover:text-blue-700">Forgot?</button>}
                                </div>
                                <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        required
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-zinc-800 bg-transparent focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none text-sm placeholder:text-gray-400 pr-10"
                                        placeholder="Enter your password"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                    >
                                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                            </div>
                        )}

                        {view === 'signup' && (
                            <div className="flex items-center gap-2">
                                <div className="relative flex items-center">
                                    <input type="checkbox" required className="peer h-4 w-4 shrink-0 rounded-sm border border-primary ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 appearance-none border-gray-300 checked:bg-blue-600 checked:border-blue-600" />
                                    <Check size={10} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white opacity-0 peer-checked:opacity-100 pointer-events-none" />
                                </div>
                                <span className="text-sm text-muted-foreground">
                                    I agree to the <a href="#" className="underline">Terms & Privacy</a>
                                </span>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-xl transition-all active:scale-[0.98] shadow-lg shadow-blue-500/20 disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {isLoading ? <Loader2 className="animate-spin mx-auto" /> :
                                view === 'login' ? "Sign In" :
                                    view === 'signup' ? "Sign Up" : "Send Reset Link"}
                        </button>

                        {view === 'forgot' && (
                            <button
                                type="button"
                                onClick={() => setView('login')}
                                className="w-full text-sm text-gray-500 hover:text-gray-700 flex items-center justify-center gap-2"
                            >
                                <ArrowLeft size={16} /> Back to Sign In
                            </button>
                        )}
                    </form>

                    {view !== 'forgot' && (
                        <div className="text-center text-sm">
                            <span className="text-muted-foreground">
                                {view === 'login' ? "Don't have an account? " : "Already have an account? "}
                            </span>
                            <button
                                onClick={() => setView(view === 'login' ? 'signup' : 'login')}
                                className="font-medium text-blue-600 hover:text-blue-700 hover:underline"
                            >
                                {view === 'login' ? "Sign Up" : "Sign In"}
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* RIGHT SIDE - BLUE BRANDING */}
            <div className="hidden lg:flex flex-col justify-center items-center bg-blue-600 p-12 relative overflow-hidden text-white">
                {/* Background Decor */}
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />
                <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-700 rounded-full blur-3xl opacity-50 translate-y-1/2 -translate-x-1/2" />

                <div className="relative z-10 max-w-lg w-full text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="mb-12"
                    >
                        <h2 className="text-3xl font-bold mb-4">Simplify Your Workflow<br />and Boost Productivity</h2>
                        <p className="text-blue-100 text-lg">Elevate your bookkeeping with powerful AI automation.</p>
                    </motion.div>

                    {/* MOCK VISUAL WIDGETS */}
                    <div className="relative h-[400px] w-full">
                        {/* Card 1: Revenue */}
                        <motion.div
                            initial={{ x: -50, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: 0.4, type: "spring" }}
                            className="absolute top-0 left-0 w-64 bg-white rounded-2xl p-4 text-black shadow-2xl shadow-blue-900/50"
                        >
                            <div className="flex justify-between items-start mb-2">
                                <span className="text-xs text-gray-500 font-medium">Total Revenue</span>
                                <div className="h-6 w-6 rounded-full bg-gray-100" />
                            </div>
                            <h3 className="text-2xl font-bold mb-1">$53,607.45</h3>
                            <div className="flex items-center text-xs text-green-600 font-medium">
                                <span>+24%</span> <span className="text-gray-400 ml-1">vs last month</span>
                            </div>
                        </motion.div>

                        {/* Card 2: Glass Activity Card (Replaced Mock Bars) */}
                        <motion.div
                            initial={{ y: 50, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.6, type: "spring" }}
                            className="absolute top-24 left-16 right-0 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-5 text-white h-auto z-0"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <h4 className="text-sm font-semibold opacity-90">Recent Transactions</h4>
                                <div className="bg-white/20 p-1 rounded-md"><ArrowUpRight size={14} /></div>
                            </div>
                            <div className="space-y-3">
                                {[1, 2, 3].map(i => (
                                    <div key={i} className="flex items-center gap-3 bg-white/10 p-2.5 rounded-xl border border-white/5">
                                        <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-[10px] font-bold">
                                            {i === 1 ? 'AWS' : i === 2 ? 'STR' : 'GGL'}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="h-2 w-20 bg-white/30 rounded mb-1.5"></div>
                                            <div className="h-1.5 w-12 bg-white/20 rounded"></div>
                                        </div>
                                        <div className="h-2 w-10 bg-green-400/80 rounded"></div>
                                    </div>
                                ))}
                            </div>
                        </motion.div>

                        {/* Card 3: Small Expense Alert */}
                        <motion.div
                            initial={{ x: 50, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: 0.8, type: "spring" }}
                            className="absolute bottom-10 right-0 w-56 bg-white rounded-2xl p-4 text-black shadow-xl z-10"
                        >
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-full bg-red-100 flex items-center justify-center text-red-500 font-bold">!</div>
                                <div>
                                    <p className="text-xs text-gray-500">New Expense</p>
                                    <p className="font-bold text-sm">Server Cost</p>
                                </div>
                                <span className="ml-auto font-bold text-red-500">-$299</span>
                            </div>
                        </motion.div>
                    </div>

                    <div className="flex justify-center gap-8 mt-12 opacity-70 grayscale">
                        <span className="font-bold text-xl">Google</span>
                        <span className="font-bold text-xl">Meta</span>
                        <span className="font-bold text-xl">Stripe</span>
                        <span className="font-bold text-xl">Mercury</span>
                    </div>
                </div>
            </div>

        </div>
    );
}
