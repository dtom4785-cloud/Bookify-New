"use client";

import React from 'react';

const Stats: React.FC = () => {
  return (
    <div className="w-full flex flex-col md:flex-row items-center justify-between gap-8 md:gap-4 py-12 border-y border-gray-100/50 bg-white/30 backdrop-blur-sm rounded-3xl px-8 md:px-16">
      
      <div className="text-center md:text-left">
         <h3 className="text-xl md:text-2xl font-bold mb-2">Key Reasons To Choose Us</h3>
         <p className="text-sm text-gray-500 max-w-[200px]">
            Financial services easy to manage, and money will never keep you in trouble.
         </p>
      </div>

      <div className="flex gap-12 md:gap-24">
        <div className="text-center md:text-left">
           <div className="text-pink-500 text-xs font-bold uppercase tracking-wider mb-1">Waitlist</div>
           <div className="text-4xl md:text-5xl font-bold mb-1">100+</div>
           <div className="text-xs text-gray-400">On the waitlist</div>
        </div>
        <div className="text-center md:text-left">
           <div className="text-pink-500 text-xs font-bold uppercase tracking-wider mb-1">Support</div>
           <div className="text-4xl md:text-5xl font-bold mb-1">24/7</div>
           <div className="text-xs text-gray-400">Customer support</div>
        </div>
        <div className="text-center md:text-left">
           <div className="text-pink-500 text-xs font-bold uppercase tracking-wider mb-1">Stage</div>
           <div className="text-4xl md:text-5xl font-bold mb-1">MVP</div>
           <div className="text-xs text-gray-400">Product Version</div>
        </div>
      </div>

    </div>
  );
};

export default Stats;
