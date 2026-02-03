"use client";

import React from 'react';

const HeroVisual: React.FC = () => {
  return (
    <div className="relative w-full max-w-[1100px] mx-auto">
      
      {/* 
          Main Dashboard Video
          Added animate-float for gentle hovering effect
      */}
      <div className="relative rounded-2xl bg-[#FFF5F7]/30 p-2 md:p-4 shadow-2xl shadow-pink-900/10 ring-1 ring-white/60 backdrop-blur-sm overflow-hidden animate-float">
        <video 
            autoPlay 
            loop 
            muted 
            playsInline
            poster="https://ik.imagekit.io/o4knhlrim/Screenshot%202026-01-29%20221147.png"
            className="w-full h-auto rounded-xl shadow-sm border border-black/5 bg-white block"
        >
            {/* Please replace the src below with the URL of the video you provided */}
            <source src="https://ik.imagekit.io/o4knhlrim/0202.mp4" type="video/mp4" />
            Your browser does not support the video tag.
        </video>
      </div>

    </div>
  );
};

export default HeroVisual;
