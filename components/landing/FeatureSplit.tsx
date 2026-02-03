"use client";

import React from 'react';
import { ArrowRight } from 'lucide-react';

interface FeatureSplitProps {
  title: string;
  description: string;
  imageSrc: string;
  reversed?: boolean;
  onLearnMore?: () => void;
}

const FeatureSplit: React.FC<FeatureSplitProps> = ({ 
  title, 
  description, 
  imageSrc, 
  reversed = false,
  onLearnMore
}) => {
  return (
    <div className={`flex flex-col ${reversed ? 'md:flex-row-reverse' : 'md:flex-row'} items-center gap-12 md:gap-20 w-full`}>
      
      {/* Text Content */}
      <div className="flex-1 text-left">
        <h3 className="text-3xl md:text-5xl font-bold mb-6 leading-tight max-w-lg">
          {title}
        </h3>
        <p className="text-gray-500 text-lg mb-8 leading-relaxed max-w-md">
          {description}
        </p>
        
        <button 
           onClick={onLearnMore}
           className="group flex items-center gap-2 bg-black text-white px-8 py-3 rounded-full font-medium hover:bg-gray-800 transition-all duration-300 hover:scale-105 active:scale-95 shadow-xl shadow-black/20 hover:shadow-2xl"
        >
           More About Us <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      {/* Visual Content */}
      <div className="flex-1 w-full">
        {/* Increased padding (p-4 md:p-6) to make image appear slightly smaller with more breathing room inside border */}
        <div className="relative rounded-2xl bg-white p-4 md:p-6 shadow-xl shadow-blue-900/5 ring-1 ring-black/5 animate-float hover:scale-[1.02] transition-transform duration-500 h-fit">
           {/* Removed aspect-ratio and object-cover to allow image to fit naturally 'within the border' */}
           <div className="rounded-xl overflow-hidden border border-gray-100 bg-gray-50/50">
              <img src={imageSrc} alt="Feature Visual" className="w-full h-auto object-contain block" />
           </div>
        </div>
      </div>

    </div>
  );
};

export default FeatureSplit;
