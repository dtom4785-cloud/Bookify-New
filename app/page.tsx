import Link from "next/link";
import { ArrowRight, CheckCircle } from "lucide-react";

export default function LandingPage() {
    return (
        <div className="min-h-screen bg-white flex flex-col font-sans">
            {/* Navbar */}
            <nav className="border-b border-slate-100 py-4 px-6 md:px-12 flex justify-between items-center bg-white/80 backdrop-blur-md sticky top-0 z-50">
                <div className="text-xl font-bold tracking-tight text-slate-900">Bookify</div>
                <div className="flex gap-4 items-center">
                    <Link href="/login" className="text-sm font-semibold text-slate-500 hover:text-slate-900 transition-colors">Sign In</Link>
                    <Link
                        href="/login"
                        className="bg-slate-900 text-white px-5 py-2.5 rounded-full text-sm font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/10"
                    >
                        Get Started
                    </Link>
                </div>
            </nav>

            {/* Hero */}
            <main className="flex-1 flex flex-col items-center justify-center text-center px-6 py-20 md:py-32 max-w-5xl mx-auto">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-600 text-xs font-bold uppercase tracking-wider mb-8 border border-indigo-100">
                    <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                    New: Shopify Integration
                </div>

                <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 tracking-tight mb-8 leading-[1.1]">
                    Automated <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">Financial Clarity</span><br /> for Modern Creators.
                </h1>

                <p className="text-lg md:text-xl text-slate-500 max-w-2xl mb-12 leading-relaxed">
                    Stop wrestling with spreadsheets. Bookify syncs with your banks and platforms to give you real-time insights, tax estimates, and profit tracking in seconds.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
                    <Link
                        href="/login"
                        className="bg-slate-900 text-white h-14 px-8 rounded-full text-base font-bold hover:bg-black transition-all shadow-xl shadow-slate-900/20 flex items-center justify-center gap-2 group"
                    >
                        Start for free <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </Link>
                    <button className="bg-white text-slate-700 border border-slate-200 h-14 px-8 rounded-full text-base font-bold hover:bg-slate-50 transition-all flex items-center justify-center">
                        View Demo
                    </button>
                </div>

                {/* Features Preview */}
                <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 text-left w-full">
                    {[
                        { title: "Real-time Profit", desc: "Know exactly how much you make after expenses and taxes." },
                        { title: "Tax Estimates", desc: "Never be surprised by tax season again with auto-calculations." },
                        { title: "Shopify Sync", desc: "Direct integration with your store for instant order tracking." }
                    ].map((f, i) => (
                        <div key={i} className="p-6 rounded-2xl bg-slate-50 border border-slate-100">
                            <div className="w-10 h-10 bg-white rounded-lg shadow-sm flex items-center justify-center mb-4 text-indigo-600">
                                <CheckCircle size={20} />
                            </div>
                            <h3 className="font-bold text-slate-900 mb-2">{f.title}</h3>
                            <p className="text-sm text-slate-500">{f.desc}</p>
                        </div>
                    ))}
                </div>
            </main>

            <footer className="py-8 text-center text-slate-400 text-sm font-medium border-t border-slate-100">
                © 2024 Bookify Inc.
            </footer>
        </div>
    );
}
