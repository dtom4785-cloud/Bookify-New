"use client";

import React from 'react';
import { Check } from 'lucide-react';

interface PricingProps {
  onJoinWaitlist: () => void;
}

const Pricing: React.FC<PricingProps> = ({ onJoinWaitlist }) => {
  return (
    <div className="w-full py-20 flex flex-col items-center">
      <h2 className="text-3xl md:text-5xl font-bold mb-6">Explore our pricing plans</h2>
      <p className="text-gray-500 mb-16 text-center max-w-lg">
        Start for free. No credit card required. <br/> 
        <span className="text-pink-500 font-semibold">100% Free during Beta.</span>
      </p>

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
         <PricingCard 
           title="Basic Plan" 
           price="0" 
           description="For individuals and small teams"
           features={["Unlimited projects", "Share with 5 team members", "Sync across devices", "30 day history"]}
           isPopular={false}
           onClick={onJoinWaitlist}
         />
         <PricingCard 
           title="Business Plan" 
           price="0" 
           description="For growing businesses"
           features={["Unlimited projects", "Share with 10 team members", "Sync across devices", "Unlimited history", "Priority Support"]}
           isPopular={true}
           onClick={onJoinWaitlist}
         />
         <PricingCard 
           title="Enterprise Plan" 
           price="0" 
           description="For large organizations"
           features={["Unlimited everything", "Dedicated account manager", "SSO Authentication", "Advanced Analytics", "Custom contracts"]}
           isPopular={false}
           onClick={onJoinWaitlist}
         />
      </div>

    </div>
  );
};

interface PricingCardProps {
  title: string;
  price: string;
  description: string;
  features: string[];
  isPopular: boolean;
  onClick: () => void;
}

const PricingCard: React.FC<PricingCardProps> = ({ title, price, description, features, isPopular, onClick }) => (
  <div className={`relative p-8 rounded-3xl border ${isPopular ? 'border-pink-200 bg-pink-50/30' : 'border-gray-200 bg-white'} flex flex-col hover:-translate-y-2 transition-transform duration-300`}>
     {isPopular && (
       <div className="absolute top-0 right-0 bg-pink-500 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl rounded-tr-2xl">
         POPULAR
       </div>
     )}
     <h3 className="text-xl font-bold mb-2">{title}</h3>
     <p className="text-xs text-gray-500 mb-6">{description}</p>
     
     <div className="flex items-baseline gap-1 mb-8">
       <span className="text-4xl font-bold">${price}</span>
       <span className="text-gray-400 text-sm">/per user/month</span>
     </div>

     <button 
       onClick={onClick}
       className={`w-full py-3 rounded-xl font-semibold mb-8 transition-colors ${isPopular ? 'bg-pink-500 text-white hover:bg-pink-600' : 'bg-white border border-gray-200 hover:bg-gray-50'}`}
     >
       Get Started
     </button>

     <div className="space-y-4">
       {features.map((feat, i) => (
         <div key={i} className="flex items-center gap-3 text-sm text-gray-600">
           <div className={`w-5 h-5 rounded-full flex items-center justify-center ${isPopular ? 'bg-pink-200 text-pink-600' : 'bg-gray-100 text-gray-600'}`}>
             <Check className="w-3 h-3" />
           </div>
           {feat}
         </div>
       ))}
     </div>
  </div>
);

export default Pricing;
