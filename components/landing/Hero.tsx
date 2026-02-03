"use client";

import React from 'react';
import HeroVisual from './HeroVisual';
import { ArrowRight } from 'lucide-react';

interface HeroProps {
  onJoinWaitlist: () => void;
}

const Hero: React.FC<HeroProps> = ({ onJoinWaitlist }) => {
  return (
    <div className="w-full max-w-[1200px] flex flex-col items-center text-center mt-8 md:mt-12 relative">
      
      {/* --- 3D Cartoon Cloud Floor --- */}
      <div className="absolute top-[20%] left-1/2 -translate-x-1/2 w-[180%] md:w-[140%] h-[1000px] -z-10 pointer-events-none select-none">
         <div className="relative w-full h-full animate-float">
            
            {/* --- Base Layer (Darker/Larger for Depth) --- */}
            <div className="absolute top-[100px] left-[20%] w-[600px] h-[600px] bg-white rounded-full shadow-[inset_-20px_-20px_60px_rgba(180,210,255,0.6)]" />
            <div className="absolute top-[120px] right-[20%] w-[650px] h-[650px] bg-white rounded-full shadow-[inset_-20px_-20px_60px_rgba(180,210,255,0.6)]" />
            
            {/* --- Mid Layer --- */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[700px] bg-gradient-to-b from-white to-blue-50 rounded-[45%] shadow-[0_20px_50px_rgba(0,0,0,0.05),inset_-10px_-10px_40px_rgba(200,230,255,0.4)]" />

            {/* --- Left Flank Puffs --- */}
            <div className="absolute top-[150px] left-[10%] w-[400px] h-[400px] bg-white rounded-full shadow-[inset_-10px_-10px_30px_rgba(200,230,255,0.5)]" />
            <div className="absolute top-[250px] left-[2%] w-[350px] h-[350px] bg-white rounded-full shadow-[inset_-10px_-10px_30px_rgba(200,230,255,0.5)]" />
            <div className="absolute top-[50px] left-[25%] w-[300px] h-[300px] bg-white rounded-full shadow-[inset_-10px_-10px_20px_rgba(200,230,255,0.3)] z-10" />

            {/* --- Right Flank Puffs --- */}
            <div className="absolute top-[180px] right-[8%] w-[450px] h-[450px] bg-white rounded-full shadow-[inset_-10px_-10px_30px_rgba(200,230,255,0.5)]" />
            <div className="absolute top-[280px] right-[0%] w-[320px] h-[320px] bg-white rounded-full shadow-[inset_-10px_-10px_30px_rgba(200,230,255,0.5)]" />
            <div className="absolute top-[80px] right-[28%] w-[280px] h-[280px] bg-white rounded-full shadow-[inset_-10px_-10px_20px_rgba(200,230,255,0.3)] z-10" />

            {/* --- Top Detail Puffs --- */}
            <div className="absolute -top-[20px] left-[40%] w-[220px] h-[220px] bg-white rounded-full shadow-[inset_-5px_-5px_15px_rgba(200,230,255,0.2)] z-20" />
            <div className="absolute -top-[40px] right-[42%] w-[260px] h-[260px] bg-white rounded-full shadow-[inset_-5px_-5px_15px_rgba(200,230,255,0.2)] z-20" />
            <div className="absolute top-[20px] left-[32%] w-[180px] h-[180px] bg-white rounded-full shadow-[inset_-5px_-5px_15px_rgba(200,230,255,0.2)] z-20" />
            <div className="absolute top-[40px] right-[35%] w-[200px] h-[200px] bg-white rounded-full shadow-[inset_-5px_-5px_15px_rgba(200,230,255,0.2)] z-20" />
         </div>
      </div>

      {/* --- Headline Section with Annotations --- */}
      <div className="relative mb-8 animate-fade-in-up z-10">
        
        {/* Line 1 */}
        <div className="flex flex-wrap justify-center items-center gap-3 md:gap-4 text-5xl md:text-6xl lg:text-[76px] font-[700] tracking-tight leading-[1.2] text-black">
          
          <span>Stop</span>

          {/* Annotated Word: wrestling */}
          <div className="relative group">
             {/* Tag */}
             <div className="absolute -top-6 -right-12 md:-right-24 bg-[#6BA6F7] text-white text-[10px] md:text-xs font-bold px-3 py-1 rounded-full shadow-sm transform rotate-6 animate-pop-in whitespace-nowrap tracking-widest">
               long hours
               <div className="absolute left-2 -bottom-1 w-2 h-2 bg-[#6BA6F7] rotate-45"></div>
             </div>
             
             {/* Box Border */}
             <span className="relative z-10 px-2 border-[3px] border-[#6BA6F7] inline-block">wrestling</span>
          </div>
        </div>

        {/* Line 2 */}
        <div className="flex flex-wrap justify-center items-center gap-3 md:gap-4 text-5xl md:text-6xl lg:text-[76px] font-[700] tracking-tight leading-[1.2] text-black mt-2">
          
          <span>with your</span>

          {/* Annotated Word: numbers */}
          <div className="relative group">
             {/* Box Border */}
             <span className="relative z-10 px-2 border-[3px] border-[#F26E86] inline-block">numbers</span>

             {/* Tag */}
             <div className="absolute -bottom-6 -right-12 md:-right-32 bg-[#F26E86] text-white text-[10px] md:text-xs font-bold px-3 py-1 rounded-md shadow-sm transform rotate-3 animate-pop-in [animation-delay:200ms] whitespace-nowrap tracking-widest">
               <div className="absolute -left-1 top-2 w-2 h-2 bg-[#F26E86] rotate-45"></div>
               easy tracking
             </div>
          </div>

        </div>
      </div>
      
      <p className="relative z-10 text-lg md:text-xl text-gray-600 mb-10 max-w-2xl leading-relaxed animate-fade-in-up [animation-delay:100ms]">
        Bookify is for right now. Know exactly how much money you made today—after ads, shipping, and refunds
      </p>

      {/* --- CTA Buttons --- */}
      <div className="relative z-10 flex flex-wrap justify-center items-center gap-4 mb-10 animate-fade-in-up [animation-delay:200ms]">
        <button 
          onClick={onJoinWaitlist}
          className="group bg-black text-white h-12 px-8 rounded-full font-medium flex items-center gap-2 hover:bg-gray-800 transition-all duration-300 hover:scale-105 active:scale-95 shadow-xl shadow-black/20 hover:shadow-2xl"
        >
          Start for free <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      {/* --- Social Proof --- */}
      <div className="relative z-10 flex items-center gap-3 mb-16 animate-fade-in-up [animation-delay:300ms]">
         <div className="flex -space-x-3">
             {/* User 1: P - Orange */}
             <div className="w-9 h-9 rounded-full border-2 border-white flex items-center justify-center bg-[#F97316] text-white font-medium text-sm">
                 P
             </div>
             {/* User 2: P - Orange */}
             <div className="w-9 h-9 rounded-full border-2 border-white flex items-center justify-center bg-[#F97316] text-white font-medium text-sm">
                 P
             </div>
             {/* User 3: D - Blue */}
             <div className="w-9 h-9 rounded-full border-2 border-white flex items-center justify-center bg-[#3B82F6] text-white font-medium text-sm">
                 D
             </div>
             {/* User 4: D - Grey */}
             <div className="w-9 h-9 rounded-full border-2 border-white flex items-center justify-center bg-[#6B7280] text-white font-medium text-sm">
                 D
             </div>
             {/* User 5: A - Green (Filler for 5th) */}
             <div className="w-9 h-9 rounded-full border-2 border-white flex items-center justify-center bg-[#10B981] text-white font-medium text-sm">
                 A
             </div>
         </div>
         <div className="text-sm font-semibold text-gray-800">
            5 users in the last hour
         </div>
      </div>

      {/* --- Visual --- */}
      <div className="w-full relative z-20 animate-scale-in [animation-delay:400ms]">
         <HeroVisual />
      </div>
      
    </div>
  );
};

export default Hero;
