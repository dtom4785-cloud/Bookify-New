"use client";

import React, { useState } from 'react';
import { Plus, Minus } from 'lucide-react';

const FAQ: React.FC = () => {
  return (
    <div className="w-full py-10 md:py-20 flex flex-col md:flex-row gap-12 md:gap-24">
      <div className="md:w-1/3">
         <h2 className="text-3xl md:text-4xl font-bold mb-4">Common Queries <br/> Explained</h2>
         <p className="text-gray-500">
           Can't find what you're looking for? <br/>
           <a href="#" className="text-pink-500 font-semibold underline">Contact our support team</a>
         </p>
      </div>

      <div className="flex-1 space-y-4">
         <FAQItem 
           question="What can I track?" 
           answer="Specifically integrates with Shopify for broken down and in-depth analytics, but you can use normally and import Google Spreadsheets, etc." 
           isOpen={true} 
         />
         <FAQItem 
           question="Do you charge any fees?" 
           answer="No, 100% free for beta testing." 
           isOpen={false} 
         />
         <FAQItem 
           question="Is my data safe?" 
           answer="Yes, we integrate with Supabase and make sure all data is secure, with regular security checks." 
           isOpen={false} 
         />
         <FAQItem 
           question="Do you offer customer support?" 
           answer="Yes you can; however, there is no official email so you can reach out via Reddit, Discord, etc." 
           isOpen={false} 
         />
      </div>
    </div>
  );
};

const FAQItem: React.FC<{ question: string; answer: string; isOpen?: boolean }> = ({ question, answer, isOpen: initialOpen }) => {
  const [isOpen, setIsOpen] = useState(initialOpen || false);

  return (
    <div className="border-b border-gray-100 pb-4">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between py-4 text-left font-semibold text-lg hover:text-pink-500 transition-colors"
      >
        {question}
        {isOpen ? <Minus className="w-5 h-5 shrink-0" /> : <Plus className="w-5 h-5 shrink-0" />}
      </button>
      <div className={`overflow-hidden transition-all duration-300 ${isOpen ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0'}`}>
        <p className="text-gray-500 pb-4 pr-8 leading-relaxed">
          {answer}
        </p>
      </div>
    </div>
  );
}

export default FAQ;
