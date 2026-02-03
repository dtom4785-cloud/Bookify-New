"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Image from "next/image";
import { Mail, Lock, Eye, EyeOff, Loader2, ChevronLeft, ChevronRight, CheckCircle, X, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function LoginPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [isSignUp, setIsSignUp] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [fullName, setFullName] = useState(""); // Added Full Name
    const [error, setError] = useState("");
    const [currentSlide, setCurrentSlide] = useState(0);
    const [showSuccessModal, setShowSuccessModal] = useState(false);

    // Slides Content
    const slides = [
        {
            type: "video",
            src: "https://ik.imagekit.io/o4knhlrim/0202%20(1).mp4?updatedAt=1770069152542",
            title: "Automate your bookkeeping",
            subtitle: "Save hours every week with AI-driven insights."
        },
        {
            type: "image",
            src: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=2670&auto=format&fit=crop",
            title: "Visual Financial Clarity",
            subtitle: "See your profit, loss, and expenses at a glance."
        }
    ];

    const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % slides.length);
    const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);

    // Check for error in URL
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
                    queryParams: { access_type: 'offline', prompt: 'consent' }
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
                        data: {
                            full_name: fullName
                        }
                    }
                });

                // Handle duplicate user error: Switch to login and try verifying password immediately
                if (error?.message?.includes('User already registered') || (error?.status === 400 && error?.message?.includes('already registered'))) {
                    // Switch to login mode
                    setIsSignUp(false);

                    // Attempt to verify password immediately since specific duplicate error means user exists
                    const { error: loginError } = await supabase.auth.signInWithPassword({ email, password });

                    if (loginError) {
                        // Password likely wrong
                        setError("It looks like you already have an account. Please enter your correct password.");
                        setIsLoading(false);
                        return;
                    }

                    // Password was correct! Now FORCE the magic link flow as requested
                    await supabase.auth.signOut(); // Ensure we don't keep the password session
                    const { error: otpError } = await supabase.auth.signInWithOtp({
                        email,
                        options: {
                            emailRedirectTo: `${window.location.origin}/api/auth/callback`
                        }
                    });

                    if (otpError) throw otpError;

                    setShowSuccessModal(true);
                    setIsLoading(false);
                    return;
                }

                if (error) throw error;
                // Show themed success modal instead of alert
                setShowSuccessModal(true);
                setIsLoading(false);
            } else {
                const { error } = await supabase.auth.signInWithPassword({ email, password });

                // Handle unconfirmed email error
                if (error?.message?.includes('Email not confirmed')) {
                    // Resend confirmation email
                    const { error: resendError } = await supabase.auth.resend({
                        type: 'signup',
                        email,
                        options: {
                            emailRedirectTo: `${window.location.origin}/api/auth/callback`
                        }
                    });

                    if (resendError) {
                        setError("Email not confirmed. Failed to resend link. Please try again.");
                    } else {
                        // Show success modal for resend
                        setShowSuccessModal(true);
                        setError("");
                    }
                    setIsLoading(false);
                    return;
                }

                if (error) throw error;

                // Password verified. FORCE Magic Link Flow.
                // We sign out the password-based session and send a magic link.
                await supabase.auth.signOut();

                const { error: otpError } = await supabase.auth.signInWithOtp({
                    email,
                    options: {
                        emailRedirectTo: `${window.location.origin}/api/auth/callback`
                    }
                });

                if (otpError) throw otpError;

                setShowSuccessModal(true);
                setIsLoading(false);
            }
        } catch (err: any) {
            setError(err.message || "Authentication failed");
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-white font-sans">

            {/* Success Modal */}
            <AnimatePresence>
                {showSuccessModal && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
                            onClick={() => setShowSuccessModal(false)}
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-md bg-white rounded-2xl shadow-2xl p-8 text-center"
                        >
                            <button
                                onClick={() => setShowSuccessModal(false)}
                                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
                            >
                                <X size={20} />
                            </button>

                            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                <CheckCircle className="w-8 h-8 text-green-600" />
                            </div>

                            <h2 className="text-2xl font-bold text-gray-900 mb-2 tracking-tight">Check your inbox!</h2>
                            <p className="text-gray-500 mb-6 tracking-tight">
                                We've sent a magic link to <span className="font-semibold text-gray-700">{email}</span>.
                                Click the link to verify your account and get started.
                            </p>

                            <div className="flex flex-col gap-3">
                                <button
                                    onClick={() => setShowSuccessModal(false)}
                                    className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 rounded-xl transition-all shadow-lg shadow-blue-500/20"
                                >
                                    Got it
                                </button>
                                <button
                                    onClick={() => {
                                        setShowSuccessModal(false);
                                        setIsSignUp(false);
                                    }}
                                    className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
                                >
                                    Back to Login
                                </button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* --- LEFT SIDE: Visual Carousel --- */}
            <div className="hidden lg:flex w-1/2 bg-[#F8FAFC] flex-col relative overflow-hidden">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentSlide}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.5 }}
                        className="absolute inset-0 w-full h-full"
                    >
                        {slides[currentSlide].type === "video" ? (
                            <video
                                src={slides[currentSlide].src}
                                autoPlay
                                loop
                                muted
                                playsInline
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <div className="w-full h-full relative">
                                <Image
                                    src={slides[currentSlide].src}
                                    alt="Visual"
                                    fill
                                    className="object-cover"
                                />
                                <div className="absolute inset-0 bg-black/10" />
                            </div>
                        )}
                    </motion.div>
                </AnimatePresence>

                {/* Overlay Text */}
                <div className="absolute bottom-0 left-0 right-0 p-12 bg-gradient-to-t from-black/60 to-transparent text-white z-10">
                    <motion.div
                        key={currentSlide + "text"}
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.2 }}
                    >
                        <h2 className="text-3xl font-bold mb-2">{slides[currentSlide].title}</h2>
                        <p className="text-gray-200 text-lg">{slides[currentSlide].subtitle}</p>
                    </motion.div>

                    {/* Pagination Controls */}
                    <div className="flex items-center gap-4 mt-8">
                        <button onClick={prevSlide} className="w-10 h-10 rounded-full border border-white/30 flex items-center justify-center hover:bg-white/20 transition-colors backdrop-blur-sm">
                            <ChevronLeft className="w-5 h-5" />
                        </button>

                        <div className="flex gap-2">
                            {slides.map((_, idx) => (
                                <div
                                    key={idx}
                                    className={`w-2.5 h-2.5 rounded-full transition-all ${idx === currentSlide ? "bg-white scale-125" : "bg-white/40"}`}
                                />
                            ))}
                        </div>

                        <button onClick={nextSlide} className="w-10 h-10 rounded-full border border-white/30 flex items-center justify-center hover:bg-white/20 transition-colors backdrop-blur-sm">
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>

            {/* --- RIGHT SIDE: Login Form --- */}
            <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-8 lg:p-16 relative">

                {/* Logo Top Right (Desktop) - BIGGER */}
                <div className="absolute top-6 right-8 hidden lg:block">
                    <img
                        src="https://ik.imagekit.io/o4knhlrim/Untitled_design__1_-removebg-preview.png?updatedAt=1769375711260"
                        alt="Bookify"
                        className="h-20 object-contain"
                    />
                </div>

                {isLoading ? (
                    <div className="flex flex-col items-center justify-center space-y-4 animate-in fade-in duration-500">
                        <div className="w-16 h-16 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>
                        <p className="text-gray-500 font-medium tracking-tight">
                            {isSignUp ? "Creating your account..." : "Signing you in..."}
                        </p>
                    </div>
                ) : (
                    <div className="w-full max-w-md">

                        {/* Mobile Logo Centered - BIGGER */}
                        <div className="flex justify-center mb-10 lg:hidden">
                            <img
                                src="https://ik.imagekit.io/o4knhlrim/Untitled_design__1_-removebg-preview.png?updatedAt=1769375711260"
                                alt="Bookify"
                                className="h-20 object-contain"
                            />
                        </div>

                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            className="text-center mb-10"
                        >
                            <h1 className="text-3xl font-semibold text-gray-900 mb-2 tracking-tight">Welcome!</h1>
                            <p className="text-gray-500 tracking-tight">Start managing your finance faster and better</p>
                        </motion.div>

                        {error && (
                            <div className={`p-4 rounded-xl mb-6 text-sm font-medium ${error.includes("Check your email") ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"}`}>
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleEmailAuth} className="space-y-5">

                            {/* Full Name - Only for Sign Up */}
                            <AnimatePresence>
                                {isSignUp && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                                        animate={{ opacity: 1, height: 'auto', marginBottom: 20 }}
                                        exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                                        className="relative overflow-hidden"
                                    >
                                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                        <input
                                            type="text"
                                            value={fullName}
                                            onChange={(e) => setFullName(e.target.value)}
                                            placeholder="Full Name"
                                            required={isSignUp}
                                            className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all text-gray-900 placeholder:text-gray-400 tracking-tight"
                                        />
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Email */}
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder={isSignUp ? "you@example.com" : "Enter your email"}
                                    required
                                    className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all text-gray-900 placeholder:text-gray-400 tracking-tight"
                                />
                            </div>

                            {/* Password */}
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder={isSignUp ? "At least 8 characters" : "Enter your password"}
                                    required
                                    minLength={isSignUp ? 8 : 1}
                                    className="w-full pl-12 pr-12 py-4 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all text-gray-900 placeholder:text-gray-400 tracking-tight"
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
                                    <button
                                        type="button"
                                        onClick={async () => {
                                            if (!email) {
                                                setError("Please enter your email address to reset your password.");
                                                return;
                                            }
                                            setIsLoading(true);
                                            setError("");
                                            try {
                                                const { error } = await supabase.auth.resetPasswordForEmail(email, {
                                                    redirectTo: `${window.location.origin}/api/auth/callback?type=recovery`,
                                                });
                                                if (error) throw error;
                                                // Re-use the success modal but with custom text if possible, or just alert for now since modal is hardcoded for signup
                                                // Let's modify the modal to support generic messages or just show a specific one
                                                // For now, I'll set a state or just alert to keep it simple as requested "fix the button"
                                                // Actually, let's use the modal by setting a "successMessage" state if we want to be fancy, 
                                                // but the current modal is hardcoded for "Check your inbox... magic link". 
                                                // Password reset IS a magic link effectively.
                                                setShowSuccessModal(true);
                                            } catch (err: any) {
                                                setError(err.message || "Failed to send reset email");
                                            } finally {
                                                setIsLoading(false);
                                            }
                                        }}
                                        className="text-sm text-blue-500 hover:text-blue-600 font-medium tracking-tight"
                                    >
                                        Forgot password?
                                    </button>
                                </div>
                            )}

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-4 rounded-xl transition-all shadow-lg shadow-blue-500/20 active:scale-[0.99] disabled:opacity-70 flex items-center justify-center gap-2 tracking-tight"
                            >
                                {isLoading && <Loader2 className="animate-spin w-5 h-5" />}
                                {isLoading ? "Processing..." : isSignUp ? "Sign Up" : "Login"}
                            </button>
                        </form>

                        {/* Divider */}
                        <div className="flex items-center gap-4 my-8">
                            <div className="flex-1 h-px bg-gray-200"></div>
                            <span className="text-gray-400 text-sm tracking-tight">or</span>
                            <div className="flex-1 h-px bg-gray-200"></div>
                        </div>

                        {/* Social Login */}
                        <div className="flex gap-4">
                            <button
                                onClick={handleGoogleLogin}
                                disabled={isLoading}
                                className="flex-1 flex items-center justify-center gap-3 py-3 px-4 border border-gray-200 rounded-xl hover:bg-gray-50 transition-all font-medium text-gray-700 tracking-tight"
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
                                className="flex-1 flex items-center justify-center gap-3 py-3 px-4 border border-gray-200 rounded-xl hover:bg-gray-50 transition-all font-medium text-gray-700 opacity-50 cursor-not-allowed tracking-tight"
                            >
                                <svg className="w-5 h-5" fill="#1877F2" viewBox="0 0 24 24">
                                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                                </svg>
                                Facebook
                            </button>
                        </div>

                        {/* Toggle Sign Up / Sign In */}
                        <p className="text-center mt-8 text-gray-500 tracking-tight">
                            {isSignUp ? "Already have an account?" : "Don't you have an account?"}{" "}
                            <button
                                onClick={() => { setIsSignUp(!isSignUp); setError(""); }}
                                className="text-blue-500 hover:text-blue-600 font-semibold"
                            >
                                {isSignUp ? "Login" : "Sign Up"}
                            </button>
                        </p>
                    </div>
                )}

                {/* Footer */}
                {!isLoading && <p className="mt-8 text-xs text-gray-400 tracking-tight">© 2026 ALL RIGHTS RESERVED - BOOKIFY</p>}
            </div>
        </div>
    );
}
