"use client";

import React from 'react';
import { ArrowLeft, Target, Zap, Shield } from 'lucide-react';
import { useEffect } from 'react';

interface AboutProps {
  onBack: () => void;
}

const About: React.FC<AboutProps> = ({ onBack }) => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="w-full min-h-screen pt-40 pb-20 px-6 md:px-12 max-w-[1200px] mx-auto animate-fade-in-up">
      
      {/* Back Button - Increased z-index and padding-top of container ensures visibility */}
      <button 
        onClick={onBack}
        className="relative z-[60] flex items-center gap-2 text-gray-500 hover:text-black transition-colors mb-8 font-medium cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Home
      </button>

      {/* Hero Section */}
      <div className="text-center mb-20">
        <h1 className="text-4xl md:text-6xl font-bold mb-6 text-gray-900 tracking-tight">
          We're building the future <br/> of <span className="text-pink-500">financial clarity</span>.
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Bookify was founded with a simple mission: to empower every entrepreneur with the real-time insights they need to grow their business with confidence.
        </p>
      </div>

      {/* Integration Logos */}
      <div className="flex flex-col md:flex-row items-center justify-center gap-10 md:gap-20 mb-24 w-full select-none">
          
          {/* Bookify Column */}
          <div className="flex flex-col items-center gap-4">
              <img 
                src="https://ik.imagekit.io/o4knhlrim/Untitled_design__1_-removebg-preview.png?updatedAt=1769375711260" 
                alt="Bookify" 
                className="h-20 md:h-24 w-auto object-contain"
              />
              <p className="font-semibold text-lg opacity-0 pointer-events-none hidden md:block">Shopify Integrated</p>
          </div>
          
          {/* X Separator Column */}
          <div className="flex flex-col items-center gap-4">
            <div className="text-black text-5xl font-light font-sans h-20 md:h-24 flex items-center justify-center">
                X
            </div>
            <p className="font-semibold text-lg opacity-0 pointer-events-none hidden md:block">Shopify Integrated</p>
          </div>

          {/* Shopify Column */}
          <div className="flex flex-col items-center gap-4">
             <img 
                src="https://www.bing.com/th/id/OIP.hMIZEzTcx9VMsuLmS43SywHaHa?w=194&h=211&c=8&rs=1&qlt=90&o=6&pid=3.1&rm=2" 
                alt="Shopify" 
                className="h-20 md:h-24 w-auto object-contain"
             />
             <p className="font-semibold text-gray-900 text-lg">Shopify Integrated</p>
          </div>
      </div>

      {/* Story Section */}
      <div className="flex flex-col md:flex-row items-center gap-12 mb-24">
         <div className="flex-1">
            <h2 className="text-3xl font-bold mb-6">Our Story</h2>
            <div className="space-y-4 text-gray-600 text-lg leading-relaxed">
                <p>
                    I was just a 16-year-old web developer, bored in my parents' attic, when I stumbled upon a subreddit of people complaining about QuickBooks. I saw TikToks of people struggling to track their finances correctly because tools like Xero & QuickBooks felt too "professional" and complex.
                </p>
                <p>
                    Personally, as someone who has dabbled in the e-com space, it was hard for me to know how much I was really making. I would have a $1,000 payout not realizing I spent $650 on ads and another $100 on subscriptions.
                </p>
                <p>
                    So I decided to make an app that tells you how much you are really making per month. It specifically integrates with Shopify and is made for young entrepreneurs like myself.
                </p>
            </div>
         </div>
         <div className="flex-1 w-full">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl rotate-2 hover:rotate-0 transition-all duration-500">
                 <img 
                    src="https://ik.imagekit.io/o4knhlrim/folder/Screenshot%202026-01-31%20164231.png" 
                    alt="Team dashboard" 
                    className="w-full h-auto object-cover"
                 />
            </div>
         </div>
      </div>

      {/* Words from our founder */}
      <div className="w-full bg-gray-50 rounded-[40px] p-10 md:p-20 text-center relative overflow-hidden mb-24">
         <div className="absolute top-10 left-10 text-9xl font-serif text-gray-200 pointer-events-none select-none opacity-50">"</div>
         <div className="absolute bottom-0 right-10 text-9xl font-serif text-gray-200 pointer-events-none select-none opacity-50 rotate-180">"</div>

         <div className="relative z-10 max-w-3xl mx-auto">
             <h3 className="text-sm font-bold tracking-widest text-pink-500 uppercase mb-8">Words from our founder</h3>
             <blockquote className="text-3xl md:text-5xl font-serif italic text-gray-900 mb-8 leading-tight">
                "Dreams without action are just dreams"
             </blockquote>
             <div className="flex items-center justify-center gap-2">
                 <span className="text-gray-600 font-bold text-lg">- Eshan-</span>
             </div>
         </div>
      </div>

      {/* What We Do Section */}
      <div className="w-full text-center max-w-5xl mx-auto">
         <h2 className="text-3xl font-bold mb-12">What We Do</h2>
         <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
            {/* Card 1 */}
            <div className="p-8 rounded-3xl bg-white border border-gray-100 shadow-xl shadow-gray-100 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">
                <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 mb-6">
                    <Target className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold mb-3">Precision Tracking</h3>
                <p className="text-gray-500 leading-relaxed">
                   Import your Google Spreadsheets in one click for easy use. You can effortlessly track all your spending and income sources in one unified view, ensuring total financial accuracy without the manual headache.
                </p>
            </div>

            {/* Card 2 */}
            <div className="p-8 rounded-3xl bg-white border border-gray-100 shadow-xl shadow-gray-100 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">
                <div className="w-12 h-12 bg-pink-100 rounded-2xl flex items-center justify-center text-pink-600 mb-6">
                    <Zap className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold mb-3">Instant Insights</h3>
                <p className="text-gray-500 leading-relaxed">
                   Unlock the power of AI to get instant tips and personalized suggestions. Our system analyzes your finances to help you spot trends, save money, and make smarter decisions faster than ever.
                </p>
            </div>

            {/* Card 3 */}
            <div className="p-8 rounded-3xl bg-white border border-gray-100 shadow-xl shadow-gray-100 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">
                <div className="w-12 h-12 bg-purple-100 rounded-2xl flex items-center justify-center text-purple-600 mb-6">
                    <Shield className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold mb-3">Secure & Reliable</h3>
                <p className="text-gray-500 leading-relaxed">
                   We utilize a robust Supabase backend infrastructure to ensure your data is always secure and reliable. With enterprise-grade encryption and regular backups, you can rest easy knowing your financial information is protected.
                </p>
            </div>
         </div>
      </div>

    </div>
  );
};

export default About;
