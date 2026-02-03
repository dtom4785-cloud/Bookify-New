"use client";

import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';

const Testimonials: React.FC = () => {
  return (
    <div className="w-full py-20">
      <h2 className="text-3xl md:text-4xl font-bold mb-12 text-center md:text-left">What they say about us</h2>
      
      <div className="flex flex-col md:flex-row gap-8 items-start">
         
         {/* Main Featured Testimonial */}
         <div className="flex-1 bg-[#FFF5F7] rounded-3xl p-8 md:p-12 flex flex-col md:flex-row gap-8 items-center relative">
            <div className="w-32 h-32 md:w-48 md:h-48 shrink-0 rounded-2xl overflow-hidden bg-gray-200 shadow-lg">
               <img src="https://i.pravatar.cc/300?img=11" alt="Jonas" className="w-full h-full object-cover" />
            </div>
            <div>
               <p className="text-lg md:text-xl font-medium leading-relaxed mb-6">
                 "This platform has completely transformed the way we handle payments. It's fast, reliable, and incredibly easy to use - saving our team more time to focus on growth!"
               </p>
               <div>
                 <div className="font-bold text-lg">Jonas Miguell</div>
                 <div className="text-pink-500 text-sm">CEO @ Company</div>
               </div>
            </div>

            {/* Nav Buttons (Absolute on desktop) */}
            <div className="flex gap-2 absolute bottom-8 right-8">
               <button className="w-10 h-10 rounded-full bg-white flex items-center justify-center hover:bg-gray-100 shadow-sm border border-gray-100">
                 <ArrowLeft className="w-4 h-4" />
               </button>
               <button className="w-10 h-10 rounded-full bg-black text-white flex items-center justify-center hover:bg-gray-800 shadow-lg">
                 <ArrowRight className="w-4 h-4" />
               </button>
            </div>
         </div>

         {/* Avatar List */}
         <div className="w-full md:w-auto flex md:flex-col gap-4 justify-center">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="w-16 h-16 md:w-20 md:h-20 rounded-2xl overflow-hidden grayscale hover:grayscale-0 transition-all cursor-pointer border-2 border-transparent hover:border-pink-300">
                 <img src={`https://i.pravatar.cc/150?img=${i + 50}`} alt="User" className="w-full h-full object-cover" />
              </div>
            ))}
         </div>
      </div>
    </div>
  );
};

export default Testimonials;
