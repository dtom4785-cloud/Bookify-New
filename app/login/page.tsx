"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Image from "next/image";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [isSignUp, setIsSignUp] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    // Check for error in URL (e.g. from OAuth callback failure)
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const errorMsg = params.get("error");
        if (errorMsg) setError(errorMsg);
    }, []);

    const handleGoogleLogin = async () => {
        setIsLoading(true);
        setError("");
        try {
            const { error } = await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo: `${window.location.origin}/api/auth/callback`,
                    queryParams: {
                        access_type: 'offline',
                        prompt: 'consent',
                    }
                },
            });
            if (error) throw error;
        } catch (err: any) {
            setError(err.message || "Failed to sign in with Google");
            setIsLoading(false);
        }
    };

    const handleEmailAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");

        try {
            if (isSignUp) {
                const { error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        emailRedirectTo: `${window.location.origin}/api/auth/callback`,
                    }
                });
                if (error) throw error;
                setError("Check your email for a confirmation link!");
            } else {
                const { error } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                });
                if (error) throw error;
                router.push("/onboarding");
                router.refresh();
            }
        } catch (err: any) {
            setError(err.message || "Authentication failed");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-white font-sans">

            {/* --- LEFT SIDE: Visual Panel --- */}
            <div className="hidden lg:flex w-1/2 bg-[#F8FAFC] flex-col p-10 relative overflow-hidden">

                {/* Logo */}
                <div className="flex items-center gap-3 mb-auto">
                    <Image
                        src="/bookify-logo.png"
                        alt="Bookify"
                        width={160}
                        height={160}
                        className="object-contain"
                    />
                </div>

                {/* Dashboard Cards */}
                <div className="flex-1 flex flex-col items-center justify-center relative">

                    {/* Balance Card */}
                    <div className="bg-white rounded-2xl shadow-xl p-6 w-[260px] mb-[-30px] z-10 border border-gray-100">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                                <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                                </svg>
                            </div>
                            <span className="text-xs text-gray-400 font-medium uppercase tracking-wider">Current Balance</span>
                        </div>
                        <div className="text-3xl font-bold text-gray-900">$24,359</div>
                    </div>

                    {/* Pie Chart Card */}
                    <div className="bg-white rounded-2xl shadow-xl p-6 w-[200px] ml-[140px] z-20 border border-gray-100">
                        <div className="relative w-28 h-28 mx-auto">
                            <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
                                <circle cx="50" cy="50" r="40" fill="none" stroke="#E5E7EB" strokeWidth="12" />
                                <circle cx="50" cy="50" r="40" fill="none" stroke="#3B82F6" strokeWidth="12" strokeDasharray="75 175" strokeLinecap="round" />
                                <circle cx="50" cy="50" r="40" fill="none" stroke="#F59E0B" strokeWidth="12" strokeDasharray="50 200" strokeDashoffset="-75" strokeLinecap="round" />
                                <circle cx="50" cy="50" r="40" fill="none" stroke="#EF4444" strokeWidth="12" strokeDasharray="40 210" strokeDashoffset="-125" strokeLinecap="round" />
                                <circle cx="50" cy="50" r="40" fill="none" stroke="#10B981" strokeWidth="12" strokeDasharray="35 215" strokeDashoffset="-165" strokeLinecap="round" />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-2xl font-bold text-gray-900">34<span className="text-sm">%</span></span>
                                <span className="text-xs text-gray-400">Food</span>
                            </div>
                        </div>
                    </div>

                    {/* New Transaction Card */}
                    <div className="bg-white rounded-2xl shadow-xl p-5 w-[200px] mt-[-20px] mr-[160px] z-10 border border-gray-100">
                        <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center mb-3">
                            <span className="text-white text-xl">+</span>
                        </div>
                        <div className="font-bold text-gray-900 mb-1">New transaction</div>
                        <div className="text-xs text-gray-400">or upload .xls file</div>
                    </div>
                </div>

                {/* Bottom Text & Pagination */}
                <div className="mt-auto">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome!</h2>
                    <p className="text-gray-500 text-sm leading-relaxed">
                        Start managing your finance faster and better<br />
                        Start managing your finance faster and better
                    </p>
                    <div className="flex items-center gap-4 mt-6">
                        <button className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center text-gray-400 hover:bg-gray-50">
                            <span className="text-lg">‹</span>
                        </button>
                        <div className="flex gap-2">
                            <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                            <div className="w-2 h-2 rounded-full bg-gray-200"></div>
                            <div className="w-2 h-2 rounded-full bg-gray-200"></div>
                        </div>
                        <button className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center text-gray-400 hover:bg-gray-50">
                            <span className="text-lg">›</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* --- RIGHT SIDE: Login Form --- */}
            <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-8 lg:p-16">

                <div className="w-full max-w-md">

                    {/* Mobile Logo */}
                    <div className="lg:hidden flex justify-center mb-10">
                        <Image
                            src="/bookify-logo.png"
                            alt="Bookify"
                            width={120}
                            height={120}
                            className="object-contain"
                        />
                    </div>

                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome!</h1>
                    <p className="text-gray-500 mb-10">Start managing your finance faster and better</p>

                    {error && (
                        <div className={`p-4 rounded-xl mb-6 text-sm font-medium ${error.includes("Check your email") ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"}`}>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleEmailAuth} className="space-y-5">
                        {/* Email */}
                        <div className="relative">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="you@example.com"
                                required
                                className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all text-gray-900 placeholder:text-gray-400"
                            />
                        </div>

                        {/* Password */}
                        <div className="relative">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="At least 8 characters"
                                required
                                minLength={8}
                                className="w-full pl-12 pr-12 py-4 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all text-gray-900 placeholder:text-gray-400"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            >
                                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                            </button>
                        </div>

                        {/* Forgot Password */}
                        {!isSignUp && (
                            <div className="text-right">
                                <button type="button" className="text-sm text-blue-500 hover:text-blue-600 font-medium">
                                    Forgot password?
                                </button>
                            </div>
                        )}

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-4 rounded-xl transition-all shadow-lg shadow-blue-500/20 active:scale-[0.99] disabled:opacity-70"
                        >
                            {isLoading ? "Loading..." : isSignUp ? "Sign Up" : "Login"}
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="flex items-center gap-4 my-8">
                        <div className="flex-1 h-px bg-gray-200"></div>
                        <span className="text-gray-400 text-sm">or</span>
                        <div className="flex-1 h-px bg-gray-200"></div>
                    </div>

                    {/* Social Login */}
                    <div className="flex gap-4">
                        <button
                            onClick={handleGoogleLogin}
                            disabled={isLoading}
                            className="flex-1 flex items-center justify-center gap-3 py-3 px-4 border border-gray-200 rounded-xl hover:bg-gray-50 transition-all font-medium text-gray-700"
                        >
                            <svg className="w-5 h-5" viewBox="0 0 24 24">
                                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                            </svg>
                            Google
                        </button>
                        <button
                            disabled
                            className="flex-1 flex items-center justify-center gap-3 py-3 px-4 border border-gray-200 rounded-xl hover:bg-gray-50 transition-all font-medium text-gray-700 opacity-50 cursor-not-allowed"
                        >
                            <svg className="w-5 h-5" fill="#1877F2" viewBox="0 0 24 24">
                                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                            </svg>
                            Facebook
                        </button>
                    </div>

                    {/* Toggle Sign Up / Sign In */}
                    <p className="text-center mt-8 text-gray-500">
                        {isSignUp ? "Already have an account?" : "Don't you have an account?"}{" "}
                        <button
                            onClick={() => { setIsSignUp(!isSignUp); setError(""); }}
                            className="text-blue-500 hover:text-blue-600 font-semibold"
                        >
                            {isSignUp ? "Login" : "Sign Up"}
                        </button>
                    </p>

                </div>

                {/* Footer */}
                <p className="mt-auto pt-10 text-xs text-gray-400">© 2026 ALL RIGHTS RESERVED</p>
            </div>
        </div>
    );
}
