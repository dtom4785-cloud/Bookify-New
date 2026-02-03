"use client";

import React from 'react';
import { ArrowRight, Wallet, ShieldCheck } from 'lucide-react';

interface BottomCTAProps {
  onJoinWaitlist: () => void;
}

const BottomCTA: React.FC<BottomCTAProps> = ({ onJoinWaitlist }) => {
  return (
    <div className="w-full mt-10">
      <div className="w-full rounded-3xl p-8 md:p-16 flex flex-col md:flex-row items-center justify-between relative overflow-hidden group shadow-2xl shadow-blue-900/5">
        
        {/* --- Background Effects (Replicated from Hero) --- */}
        <div className="absolute inset-0 z-0 pointer-events-none">
            {/* Base Gradient */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,var(--tw-gradient-stops))] from-sky-200 via-sky-50 to-white" />
            
            {/* Breathing Pink Overlay */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,var(--tw-gradient-stops))] from-pink-200 via-pink-50 to-transparent animate-breathe opacity-70" />

            {/* Cloud Puffs */}
             <div className="absolute -top-20 -right-20 w-[400px] h-[400px] bg-white rounded-full shadow-[inset_-10px_-10px_30px_rgba(200,230,255,0.5)] blur-sm opacity-60 animate-float" />
             <div className="absolute -bottom-20 -left-20 w-[350px] h-[350px] bg-white rounded-full shadow-[inset_-10px_-10px_30px_rgba(200,230,255,0.5)] blur-sm opacity-60 animate-float [animation-delay:2s]" />
             
             {/* Extra cloud details */}
             <div className="absolute top-[20%] right-[30%] w-[150px] h-[150px] bg-white/40 rounded-full blur-xl" />
        </div>

        <div className="relative z-10 max-w-lg text-center md:text-left">
          <h2 className="text-3xl md:text-4xl font-bold mb-6 text-gray-900">
            Ready to Transform <br/> Your Finances?
          </h2>
          <p className="text-gray-600 mb-8 text-lg">
            Join thousands of businesses already growing with Bookify. Start your free trial today.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
             <button 
               onClick={onJoinWaitlist}
               className="bg-black text-white px-8 py-3 rounded-full font-medium hover:bg-gray-800 transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-xl active:scale-95"
             >
               Get Started <ArrowRight className="w-4 h-4" />
             </button>
          </div>
        </div>

        {/* Floating cards decoration */}
        <div className="relative mt-12 md:mt-0 w-full md:w-1/2 h-[250px] flex items-center justify-center z-10">
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-40 bg-white/80 backdrop-blur-md border border-white/50 rounded-xl shadow-xl flex items-center justify-center gap-3 z-10 animate-float">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                  <Wallet className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-gray-400">Total Balance</div>
                  <div className="text-xl font-bold text-gray-900">$42,593.00</div>
                </div>
             </div>
             
             <div className="absolute top-[20%] right-[10%] w-48 h-16 bg-white/80 backdrop-blur-md border border-white/50 rounded-lg shadow-lg flex items-center gap-3 px-4 animate-float [animation-delay:1s] z-0 opacity-80">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                   <ShieldCheck className="w-4 h-4" />
                </div>
                <div className="text-xs font-semibold text-gray-900">Secure Payment</div>
             </div>
        </div>

      </div>
    </div>
  );
};

export default BottomCTA;
