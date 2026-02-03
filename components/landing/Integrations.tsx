"use client";

import React, { useEffect, useRef, useState } from 'react';
import { Zap } from 'lucide-react';

const Integrations: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.3 });

    if (ref.current) observer.observe(ref.current);

    return () => observer.disconnect();
  }, []);

  const tools = [
    { 
      name: 'Facebook', 
      icon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b8/2021_Facebook_icon.svg/2048px-2021_Facebook_icon.svg.png', 
      pos: 'top-[10%] right-[15%]' 
    },
    { 
      name: 'Instagram', 
      icon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e7/Instagram_logo_2016.svg/2048px-Instagram_logo_2016.svg.png', 
      pos: 'bottom-[25%] right-[5%]' 
    },
    { 
      name: 'Shopify', 
      icon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e3/Shopify_Logo_Bag.png/1024px-Shopify_Logo_Bag.png', 
      pos: 'bottom-[10%] left-[25%]' 
    },
    { 
      name: 'TikTok', 
      icon: 'https://cdn.icon-icons.com/icons2/2972/PNG/512/tiktok_logo_icon_186896.png', 
      pos: 'top-[35%] left-[5%]' 
    },
    {
      name: 'Plaid',
      icon: 'https://th.bing.com/th/id/OIP.AG50YMQSc79aTyFYtih4ZgHaCy?pid=ImgDetMain',
      pos: 'top-[-5%] left-[40%]'
    }
  ];

  return (
    <div ref={ref} className="w-full py-20 flex flex-col items-center text-center relative">
      
      <h2 className="text-3xl md:text-5xl font-bold mb-4 relative z-10">
        Integrate <span className="relative inline-block px-1">Bookify<span className="absolute inset-0 bg-blue-100 -z-10 skew-x-[-10deg] rounded-sm opacity-50"></span></span> with <br/>
        Your Favorite <span className="relative inline-block px-1">Apps<span className="absolute inset-0 bg-pink-100 -z-10 skew-x-[10deg] rounded-sm opacity-50"></span></span>
      </h2>
      
      <p className="text-gray-500 mb-16 max-w-xl">
        Connect with the tools you already use to explore fresh insights and smooth workflows.
      </p>

      {/* Orbit/Connection Visual */}
      <div className="relative w-[300px] h-[300px] md:w-[500px] md:h-[500px] flex items-center justify-center">
        
        {/* Rings */}
        <div className="absolute inset-0 border-2 border-dashed border-gray-400 rounded-full animate-[spin_60s_linear_infinite]" />
        <div className="absolute inset-[25%] border-2 border-dashed border-gray-300 rounded-full animate-[spin_40s_linear_infinite_reverse]" />

        {/* Center Logo */}
        <div className="relative z-10 w-24 h-24 bg-white rounded-3xl shadow-xl flex items-center justify-center ring-4 ring-pink-50">
             <Zap className="w-10 h-10 text-pink-500 fill-pink-500/20" />
        </div>

        {/* Floating Tool Icons */}
        {tools.map((tool, idx) => (
           <div 
             key={idx} 
             className={`absolute ${tool.pos} transition-all duration-700 cubic-bezier(0.175, 0.885, 0.32, 1.275) ${isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-0'}`}
             style={{ transitionDelay: `${idx * 150}ms` }}
           >
             <div 
               className="px-5 py-2.5 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.08)] bg-white font-bold text-sm flex items-center gap-3 animate-float border border-gray-100 hover:border-pink-200 transition-colors whitespace-nowrap"
               style={{ animationDelay: `${idx * 0.8}s` }}
             >
                <img src={tool.icon} alt={tool.name} className="w-6 h-6 object-contain" />
                {tool.name}
             </div>
           </div>
        ))}
      </div>

    </div>
  );
};

export default Integrations;
