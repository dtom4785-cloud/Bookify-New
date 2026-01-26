
"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Info } from "lucide-react";

// Simple dictionary for MVP
const DICTIONARY: Record<string, string> = {
    "Net Income": "Total earnings (Profit) after subtracting all expenses, taxes, and costs from revenue.",
    "COGS": "Cost of Goods Sold. The direct costs attributable to the production of the goods sold in a company.",
    "VAT": "Value-Added Tax. A consumption tax placed on a product whenever value is added at each stage of the supply chain.",
    "Tax Liability": "The total amount of tax debt you owe to tax authorities (HMRC/IRS).",
    "Runway": "The amount of time your business can keep operating before it runs out of money.",
    "Shopify Fees": "Transaction and subscription fees charged by Shopify directly to your account.",
    "Gross Sales": "The grand total of all sale transactions reported in a period, without any deductions.",
    "Est. Tax Liability": "An automated calculation of what you likely owe based on your current Net Income and local tax rules."
};

interface SmartTermProps {
    children: React.ReactNode;
    term?: string; // If the text itself isn't the key (e.g. children="Profit", term="Net Income")
}

export function SmartTerm({ children, term }: SmartTermProps) {
    const [isHovered, setIsHovered] = useState(false);

    // Determine the key to look up
    const lookupKey = term || (typeof children === 'string' ? children : '');
    const definition = DICTIONARY[lookupKey] || "AI-enhanced definition coming soon.";

    return (
        <span
            className="relative inline-block cursor-default group"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {/* The Text itself */}
            <span className="border-b border-dashed border-zinc-400 dark:border-zinc-600 group-hover:border-blue-500 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                {children}
            </span>

            {/* The Tooltip Portal */}
            <AnimatePresence>
                {isHovered && (
                    <motion.div
                        initial={{ opacity: 0, y: 5, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 5, scale: 0.95 }}
                        transition={{ duration: 0.15, ease: "easeOut" }}
                        className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-64 z-50 pointer-events-none"
                    >
                        <div className="bg-zinc-900 dark:bg-zinc-800 text-white p-3 rounded-xl shadow-xl border border-zinc-700/50 backdrop-blur-sm">
                            <div className="flex items-center gap-2 mb-1 text-xs font-bold text-blue-300 uppercase tracking-wider">
                                <Sparkles size={12} />
                                <span>Smart Definition</span>
                            </div>
                            <p className="text-xs text-zinc-200 leading-relaxed font-medium">
                                {definition}
                            </p>
                            {/* Little arrow */}
                            <div className="absolute left-1/2 -ml-1.5 -bottom-1.5 w-3 h-3 bg-zinc-900 dark:bg-zinc-800 rotate-45 border-r border-b border-zinc-700/50" />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </span>
    );
}
