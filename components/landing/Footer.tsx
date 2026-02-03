"use client";

import React from 'react';
import { LayoutGrid, Twitter, Facebook, Instagram, Linkedin } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-white pt-20 pb-10 border-t border-gray-100 mt-20">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12">
        
        <div className="grid grid-cols-2 md:grid-cols-5 gap-10 mb-20">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
             <div className="flex items-center gap-2 mb-6">
                <img 
                  src="https://ik.imagekit.io/o4knhlrim/Untitled_design__1_-removebg-preview.png?updatedAt=1769375711260" 
                  alt="Bookify" 
                  className="h-10 w-auto object-contain"
                />
             </div>
             <p className="text-sm text-gray-500 mb-6">
               Finance management for the modern era. Simple, fast, and effective.
             </p>
          </div>

          {/* Links */}
          <div className="flex flex-col gap-4">
             <h4 className="font-bold mb-2">Platform</h4>
             <a href="#" className="text-sm text-gray-500 hover:text-black">Features</a>
             <a href="#" className="text-sm text-gray-500 hover:text-black">Pricing</a>
             <a href="#" className="text-sm text-gray-500 hover:text-black">Security</a>
          </div>

          <div className="flex flex-col gap-4">
             <h4 className="font-bold mb-2">Home</h4>
             <a href="#" className="text-sm text-gray-500 hover:text-black">About Us</a>
             <a href="#" className="text-sm text-gray-500 hover:text-black">Careers</a>
             <a href="#" className="text-sm text-gray-500 hover:text-black">Partners</a>
          </div>

          <div className="flex flex-col gap-4">
             <h4 className="font-bold mb-2">Resources</h4>
             <a href="#" className="text-sm text-gray-500 hover:text-black">Blog</a>
             <a href="#" className="text-sm text-gray-500 hover:text-black">Help Center</a>
             <a href="#" className="text-sm text-gray-500 hover:text-black">API Docs</a>
          </div>

          <div className="flex flex-col gap-4">
             <h4 className="font-bold mb-2">Solutions</h4>
             <a href="#" className="text-sm text-gray-500 hover:text-black">Startups</a>
             <a href="#" className="text-sm text-gray-500 hover:text-black">Enterprise</a>
             <a href="#" className="text-sm text-gray-500 hover:text-black">Agencies</a>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between pt-8 border-t border-gray-100">
           <div className="text-xs text-gray-400 mb-4 md:mb-0">
             © 2026 Bookify Inc. All rights reserved.
           </div>
           
           <div className="flex items-center gap-4 text-gray-400">
              <a href="#" className="hover:text-black"><Twitter className="w-5 h-5" /></a>
              <a href="#" className="hover:text-black"><Facebook className="w-5 h-5" /></a>
              <a href="#" className="hover:text-black"><Instagram className="w-5 h-5" /></a>
              <a href="#" className="hover:text-black"><Linkedin className="w-5 h-5" /></a>
           </div>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
