"use client";

import React from 'react';

const Logos: React.FC = () => {
  const logos = [
    { 
      name: 'Plaid', 
      src: 'https://th.bing.com/th/id/OIP.AG50YMQSc79aTyFYtih4ZgHaCy?pid=ImgDetMain', 
      className: 'h-8 md:h-10' 
    },
    { 
      name: 'Shopify', 
      src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Shopify_logo_2018.svg/2560px-Shopify_logo_2018.svg.png', 
      className: 'h-8 md:h-9' 
    },
    { 
      name: 'TikTok', 
      src: 'https://upload.wikimedia.org/wikipedia/en/thumb/a/a9/TikTok_logo.svg/2560px-TikTok_logo.svg.png', 
      className: 'h-7 md:h-8' 
    },
    { 
      name: 'Facebook', 
      src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/89/Facebook_Logo_%282019%29.svg/2560px-Facebook_Logo_%282019%29.svg.png', 
      className: 'h-5 md:h-6' 
    },
    { 
      name: 'Instagram', 
      src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Instagram_logo.svg/2560px-Instagram_logo.svg.png', 
      className: 'h-8 md:h-10' 
    },
  ];

  // Repeat logos enough times to fill the screen and allow for smooth looping
  const items = [...logos, ...logos, ...logos, ...logos, ...logos, ...logos];

  return (
    <div className="w-full mt-10 md:mt-20 relative">
      
      <p className="text-center text-sm font-bold text-gray-400 mb-10 uppercase tracking-widest">
        Works with your favorite apps
      </p>

      <div className="relative w-full overflow-hidden">
        {/* Gradient Fade Masks */}
        <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none" />

        {/* Marquee Container */}
        <div className="flex w-max animate-marquee items-center gap-16 md:gap-24 py-4">
            {items.map((logo, index) => (
            <div key={index} className="flex items-center justify-center opacity-40 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-500 cursor-pointer">
                <img 
                src={logo.src} 
                alt={logo.name} 
                className={`${logo.className} w-auto object-contain`}
                />
            </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default Logos;
