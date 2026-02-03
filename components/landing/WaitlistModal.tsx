"use client";

import React, { useState } from 'react';
import { X, CheckCircle } from 'lucide-react';

interface WaitlistModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const WaitlistModal: React.FC<WaitlistModalProps> = ({ isOpen, onClose }) => {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Close on Escape key
  React.useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const form = e.currentTarget;
    const data = new FormData(form);
    
    try {
        const response = await fetch("https://formspree.io/f/xykjqoao", {
            method: "POST",
            body: data,
            headers: {
                'Accept': 'application/json'
            }
        });
        
        if (response.ok) {
            setIsSubmitted(true);
        }
    } catch (error) {
        console.error("Submission error:", error);
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative bg-white rounded-[32px] shadow-2xl w-full max-w-[1100px] min-h-[500px] flex flex-col md:flex-row overflow-hidden animate-scale-in">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 z-50 p-2 rounded-full bg-white/50 hover:bg-gray-100 transition-colors"
        >
          <X className="w-5 h-5 text-gray-500" />
        </button>

        {/* LEFT COLUMN: Form */}
        <div className="w-full md:w-1/2 p-8 md:p-12 lg:p-16 flex flex-col justify-center bg-white relative">
            
            {/* Header / Logo Area */}
            <div className="flex items-center gap-3 mb-10">
                <img 
                  src="https://ik.imagekit.io/o4knhlrim/Untitled_design__1_-removebg-preview.png?updatedAt=1769375711260" 
                  alt="Bookify" 
                  className="h-24 w-auto object-contain"
                />
            </div>

            {isSubmitted ? (
                <div className="flex flex-col items-start animate-fade-in-up">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-6 text-green-600">
                        <CheckCircle className="w-6 h-6" />
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-4">You're on the list!</h2>
                    <p className="text-gray-600 mb-8 leading-relaxed">
                        Thanks for joining. We've sent a confirmation email to your inbox. We'll notify you as soon as early access opens.
                    </p>
                    <button 
                        onClick={onClose}
                        className="text-black font-semibold hover:text-gray-700 flex items-center gap-2"
                    >
                        Back to site
                    </button>
                </div>
            ) : (
                <div className="animate-fade-in-up">
                    <h2 className="text-[32px] md:text-[40px] font-bold text-gray-900 mb-4 tracking-tight leading-[1.1]">
                        Get early access!
                    </h2>
                    <p className="text-gray-500 text-lg mb-10 leading-relaxed">
                        Early users get lifetime free access when we launch.
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        
                        <div>
                            <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-1.5">Email</label>
                            <input 
                                type="email" 
                                id="email"
                                name="email"
                                required
                                placeholder="Enter your email" 
                                className="w-full px-4 py-3 rounded-xl bg-gray-100 border border-transparent focus:bg-white focus:border-gray-300 focus:ring-4 focus:ring-gray-100 outline-none transition-all placeholder:text-gray-400 text-black"
                            />
                        </div>

                        <button 
                            type="submit" 
                            disabled={isSubmitting}
                            className="w-full bg-black text-white font-semibold py-3 rounded-xl hover:bg-gray-800 transition-all shadow-lg shadow-gray-200 active:scale-[0.99] disabled:opacity-70 mt-2"
                        >
                            {isSubmitting ? 'Joining...' : 'Join waitlist'}
                        </button>
                    </form>
                </div>
            )}
        </div>

        {/* RIGHT COLUMN: Visual */}
        <div className="hidden md:flex w-1/2 bg-[#F9FAFB] items-center justify-center p-8 lg:p-12 relative overflow-hidden">
             
             {/* Decorative Background Elements */}
             <div className="absolute top-0 right-0 w-64 h-64 bg-gray-100 rounded-full blur-3xl opacity-60 -translate-y-1/2 translate-x-1/2" />
             <div className="absolute bottom-0 left-0 w-64 h-64 bg-gray-200 rounded-full blur-3xl opacity-60 translate-y-1/2 -translate-x-1/2" />

             {/* Video Container */}
             <div className="relative w-full max-w-[550px] bg-white rounded-xl shadow-[0_20px_50px_-12px_rgba(0,0,0,0.12)] border border-gray-200 overflow-hidden animate-slide-in-right">
                <video 
                    autoPlay 
                    loop 
                    muted 
                    playsInline
                    poster="https://ik.imagekit.io/o4knhlrim/folder/Screenshot%202026-01-31%20164231.png"
                    className="w-full h-auto object-cover block"
                >
                    <source src="https://ik.imagekit.io/o4knhlrim/0202%20(1).mp4" type="video/mp4" />
                    Your browser does not support the video tag.
                </video>
             </div>

        </div>

      </div>
    </div>
  );
};

export default WaitlistModal;
