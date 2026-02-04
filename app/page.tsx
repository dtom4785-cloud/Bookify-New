"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

// Landing Components
import Navbar from '@/components/landing/Navbar';
import Hero from '@/components/landing/Hero';
import Logos from '@/components/landing/Logos';
import FeaturesGrid from '@/components/landing/FeaturesGrid';
import FeatureSplit from '@/components/landing/FeatureSplit';
import Integrations from '@/components/landing/Integrations';
import Stats from '@/components/landing/Stats';
import Pricing from '@/components/landing/Pricing';
import FAQ from '@/components/landing/FAQ';
import BottomCTA from '@/components/landing/BottomCTA';
import Footer from '@/components/landing/Footer';
import About from '@/components/landing/About';
import CustomCursor from '@/components/landing/CustomCursor';

export default function LandingPage() {
    const router = useRouter();
    const [currentView, setCurrentView] = useState<'home' | 'about'>('home');

    // Redirect to login page instead of opening waitlist
    const handleGetStarted = () => {
        router.push('/login');
    };

    const navigateToHome = () => {
        setCurrentView('home');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const navigateToAbout = () => {
        setCurrentView('about');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleNavClick = (sectionId: string) => {
        if (currentView === 'about') {
            setCurrentView('home');
            setTimeout(() => {
                const el = document.getElementById(sectionId);
                if (el) el.scrollIntoView({ behavior: 'smooth' });
            }, 100);
        }
    };

    // Inject global style for custom cursor on this page ONLY
    useEffect(() => {
        const style = document.createElement('style');
        style.id = 'landing-cursor-override';
        style.innerHTML = `
      @media (pointer: fine) {
        html, body, *, a, button, input, select, textarea {
          cursor: none !important;
        }
      }
      ::-webkit-scrollbar { width: 8px; }
      ::-webkit-scrollbar-track { background: #fff; }
      ::-webkit-scrollbar-thumb { background: #e5e7eb; border-radius: 4px; }
      ::-webkit-scrollbar-thumb:hover { background: #d1d5db; }
    `;
        document.head.appendChild(style);
        return () => {
            const existingStyle = document.getElementById('landing-cursor-override');
            if (existingStyle) document.head.removeChild(existingStyle);
        };
    }, []);

    return (
        <div className="relative min-h-screen bg-white text-[#111827] font-sans selection:bg-pink-100 overflow-y-auto overflow-x-hidden">

            <CustomCursor />

            <Navbar
                onJoinWaitlist={handleGetStarted}
                onNavigate={handleNavClick}
                currentView={currentView}
            />

            {currentView === 'about' ? (
                <About onBack={navigateToHome} />
            ) : (
                <>
                    {/* --- Hero Section Wrapper (Gradient Background) --- */}
                    <div className="relative w-full">

                        {/* Enhanced Premium Gradient Background */}
                        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
                            {/* Base soft gradient */}
                            <div className="absolute inset-0 bg-white" />

                            {/* Animated mesh blobs for premium feel */}
                            <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-[#635BFF]/10 blur-[120px] rounded-full animate-float opacity-70" />
                            <div className="absolute top-[20%] right-[-5%] w-[40%] h-[40%] bg-[#FF3BFF]/10 blur-[120px] rounded-full animate-breathe opacity-50" style={{ animationDelay: '2s' }} />
                            <div className="absolute bottom-[-10%] left-[20%] w-[30%] h-[30%] bg-[#3B82F6]/10 blur-[100px] rounded-full animate-float opacity-40" style={{ animationDelay: '4s' }} />

                            {/* The core "Twinkle" style top-down gradient */}
                            <div className="absolute inset-0 bg-[radial-gradient(ellipse_100%_100%_at_50%_0%,rgba(99,91,255,0.15),transparent)]" />
                            <div className="absolute inset-0 bg-[radial-gradient(ellipse_120%_80%_at_50%_-10%,rgba(255,59,255,0.1),transparent)]" />

                            <div className="absolute top-0 left-0 right-0 h-[45vh] bg-gradient-to-b from-white/30 to-transparent" />
                            <div
                                className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-white via-white/80 to-transparent backdrop-blur-xl"
                                style={{
                                    maskImage: 'linear-gradient(to top, black, transparent)',
                                    WebkitMaskImage: 'linear-gradient(to top, black, transparent)'
                                }}
                            />
                        </div>

                        {/* Hero Content */}
                        <main id="home" className="relative z-10 flex flex-col items-center w-full pt-28 pb-10 px-4 md:px-6 max-w-[1440px] mx-auto scroll-mt-20">
                            <Hero onJoinWaitlist={handleGetStarted} />
                        </main>
                    </div>

                    {/* --- Rest of Page (White Background) --- */}
                    <div className="relative z-20 w-full bg-white flex flex-col items-center px-4 md:px-6">

                        <div className="w-full max-w-[1200px] flex flex-col gap-24 md:gap-32 pb-20 pt-10">
                            <Logos />

                            <div id="features" className="scroll-mt-32 w-full">
                                <FeaturesGrid />
                            </div>

                            <div className="flex flex-col gap-20">
                                <FeatureSplit
                                    title="Great Overview of your entire transaction"
                                    description="Get all your finance overview with value & visualize KPI that matters quickly, so you can master finance."
                                    imageSrc="https://ik.imagekit.io/o4knhlrim/folder/Screenshot%202026-01-31%20164231.png"
                                    onLearnMore={navigateToAbout}
                                />
                                <FeatureSplit
                                    title="Seamless Integration with Shopify"
                                    description="Paste one link to sync all your data."
                                    imageSrc="https://ik.imagekit.io/o4knhlrim/folder/image.png"
                                    reversed
                                    onLearnMore={navigateToAbout}
                                />
                            </div>

                            <Integrations />
                            <Stats />

                            <div id="pricing" className="scroll-mt-32 w-full">
                                <Pricing onJoinWaitlist={handleGetStarted} />
                            </div>

                            <div id="faq" className="scroll-mt-32 w-full">
                                <FAQ />
                            </div>

                            <BottomCTA onJoinWaitlist={handleGetStarted} />
                        </div>
                    </div>
                </>
            )}

            {currentView === 'home' && <Footer />}

        </div>
    );
}
