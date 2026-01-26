"use client";

import { useState } from "react";
import { X, Search, Calendar, DollarSign, Tag, Bell } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

// SaaS Library - Popular Services with Logos and Categories
const SAAS_LIBRARY = [
    { id: 1, name: "Adobe Creative Cloud", logo: "🎨", category: "Software/Design", defaultAmount: 54.99 },
    { id: 2, name: "Slack", logo: "💬", category: "Communication", defaultAmount: 8.00 },
    { id: 3, name: "AWS", logo: "☁️", category: "Infrastructure", defaultAmount: 150.00 },
    { id: 4, name: "Shopify", logo: "🛍️", category: "E-commerce", defaultAmount: 29.00 },
    { id: 5, name: "Notion", logo: "📝", category: "Productivity", defaultAmount: 10.00 },
    { id: 6, name: "Figma", logo: "🎨", category: "Software/Design", defaultAmount: 15.00 },
    { id: 7, name: "GitHub", logo: "🐙", category: "Development", defaultAmount: 7.00 },
    { id: 8, name: "Zoom", logo: "📹", category: "Communication", defaultAmount: 14.99 },
    { id: 9, name: "Dropbox", logo: "📦", category: "Storage", defaultAmount: 11.99 },
    { id: 10, name: "Netflix", logo: "🎬", category: "Entertainment", defaultAmount: 15.99 },
];

interface AddSubscriptionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave?: (subscription: SubscriptionData) => void;
}

interface SubscriptionData {
    serviceName: string;
    amount: number;
    currency: string;
    billingCycle: "Monthly" | "Annual" | "Quarterly";
    nextPaymentDate: string;
    category: string;
    remindBeforeRenewal: boolean;
    logo?: string;
    domain?: string;
    paymentMethod?: string;
    notes?: string;
}

export function AddSubscriptionModal({ isOpen, onClose, onSave }: AddSubscriptionModalProps) {
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedService, setSelectedService] = useState<typeof SAAS_LIBRARY[0] | null>(null);
    const [showSuggestions, setShowSuggestions] = useState(false);

    // Form State
    const [formData, setFormData] = useState<SubscriptionData>({
        serviceName: "",
        amount: 0,
        currency: "USD",
        billingCycle: "Monthly",
        nextPaymentDate: "",
        category: "",
        remindBeforeRenewal: true,
        logo: "",
        domain: "",
        paymentMethod: "Card",
        notes: ""
    });

    // Filter suggestions based on search
    const suggestions = SAAS_LIBRARY.filter(service =>
        service.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Handle service selection from autosuggest
    const handleServiceSelect = (service: typeof SAAS_LIBRARY[0]) => {
        setSelectedService(service);
        setFormData({
            ...formData,
            serviceName: service.name,
            amount: service.defaultAmount,
            category: service.category,
            logo: service.logo
        });
        setSearchQuery(service.name);
        setShowSuggestions(false);
    };

    // Handle form submission
    const handleSave = () => {
        if (!formData.serviceName || !formData.amount || !formData.nextPaymentDate) {
            alert("Please fill in all required fields");
            return;
        }

        // Call parent callback with subscription data
        onSave?.(formData);

        // Reset form and close
        setFormData({
            serviceName: "",
            amount: 0,
            currency: "USD",
            billingCycle: "Monthly",
            nextPaymentDate: "",
            category: "",
            remindBeforeRenewal: true,
            logo: "",
            domain: "",
            paymentMethod: "Card",
            notes: ""
        });
        setSearchQuery("");
        setSelectedService(null);
        onClose();
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        transition={{ type: "spring", duration: 0.3 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4"
                    >
                        <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
                            {/* Header */}
                            <div className="sticky top-0 bg-white dark:bg-zinc-900 border-b border-black/5 dark:border-white/5 p-6 flex items-center justify-between">
                                <div>
                                    <h2 className="text-2xl font-bold text-foreground">Add Subscription</h2>
                                    <p className="text-sm text-muted-foreground mt-1">Track your recurring expenses</p>
                                </div>
                                <button
                                    onClick={onClose}
                                    className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-full transition-colors"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            {/* Form */}
                            <div className="p-6 space-y-5">
                                {/* Service Name with Autosuggest */}
                                <div className="relative">
                                    <label className="block text-sm font-semibold text-foreground mb-2">
                                        Service Name <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                                        <input
                                            type="text"
                                            value={searchQuery}
                                            onChange={(e) => {
                                                setSearchQuery(e.target.value);
                                                setShowSuggestions(true);
                                                setFormData({ ...formData, serviceName: e.target.value });
                                            }}
                                            onFocus={() => setShowSuggestions(true)}
                                            placeholder="Search for a service (e.g., Adobe, Slack)"
                                            className="w-full pl-10 pr-4 py-3 bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                                        />

                                        {/* Selected Service Logo */}
                                        {selectedService && (
                                            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-2xl">
                                                {selectedService.logo}
                                            </div>
                                        )}
                                    </div>

                                    {/* Autosuggest Dropdown */}
                                    {showSuggestions && searchQuery && suggestions.length > 0 && (
                                        <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-zinc-800 border border-black/10 dark:border-white/10 rounded-xl shadow-xl z-10 max-h-60 overflow-y-auto">
                                            {suggestions.map((service) => (
                                                <button
                                                    key={service.id}
                                                    onClick={() => handleServiceSelect(service)}
                                                    className="w-full flex items-center gap-3 p-3 hover:bg-black/5 dark:hover:bg-white/5 transition-colors text-left"
                                                >
                                                    <span className="text-2xl">{service.logo}</span>
                                                    <div className="flex-1">
                                                        <p className="font-medium text-sm">{service.name}</p>
                                                        <p className="text-xs text-muted-foreground">{service.category}</p>
                                                    </div>
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Domain / URL */}
                                <div>
                                    <label className="block text-sm font-semibold text-foreground mb-2">
                                        Website / Domain
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.domain || ""}
                                        onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                                        placeholder="e.g., adobe.com"
                                        className="w-full px-4 py-3 bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                {/* Amount & Currency */}
                                <div className="grid grid-cols-3 gap-3">
                                    <div className="col-span-2">
                                        <label className="block text-sm font-semibold text-foreground mb-2">
                                            Amount <span className="text-red-500">*</span>
                                        </label>
                                        <div className="relative">
                                            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                                            <input
                                                type="number"
                                                step="0.01"
                                                value={formData.amount || ""}
                                                onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) })}
                                                placeholder="0.00"
                                                className="w-full pl-10 pr-4 py-3 bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-foreground mb-2">Currency</label>
                                        <select
                                            value={formData.currency}
                                            onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                                            className="w-full px-3 py-3 bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        >
                                            <option value="USD">USD</option>
                                            <option value="EUR">EUR</option>
                                            <option value="GBP">GBP</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Billing Cycle & Payment Method */}
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-sm font-semibold text-foreground mb-2">Billing Cycle</label>
                                        <select
                                            value={formData.billingCycle}
                                            onChange={(e) => setFormData({ ...formData, billingCycle: e.target.value as any })}
                                            className="w-full px-3 py-3 bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        >
                                            <option value="Monthly">Monthly</option>
                                            <option value="Annual">Annual</option>
                                            <option value="Quarterly">Quarterly</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-foreground mb-2">Payment Method</label>
                                        <select
                                            value={formData.paymentMethod}
                                            onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                                            className="w-full px-3 py-3 bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        >
                                            <option value="Card">Card</option>
                                            <option value="ACH">ACH</option>
                                            <option value="PayPal">PayPal</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Next Payment Date */}
                                <div>
                                    <label className="block text-sm font-semibold text-foreground mb-2">
                                        Next Payment Date <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                                        <input
                                            type="date"
                                            value={formData.nextPaymentDate}
                                            onChange={(e) => setFormData({ ...formData, nextPaymentDate: e.target.value })}
                                            className="w-full pl-10 pr-4 py-3 bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                </div>

                                {/* Category */}
                                <div>
                                    <label className="block text-sm font-semibold text-foreground mb-2">Category</label>
                                    <div className="relative">
                                        <Tag className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                                        <input
                                            type="text"
                                            value={formData.category}
                                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                            placeholder="e.g., Software, Marketing"
                                            className="w-full pl-10 pr-4 py-3 bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                </div>

                                {/* Notes */}
                                <div>
                                    <label className="block text-sm font-semibold text-foreground mb-2">Notes</label>
                                    <textarea
                                        value={formData.notes || ""}
                                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                        placeholder="Add any details here..."
                                        rows={2}
                                        className="w-full px-4 py-3 bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                                    />
                                </div>

                                {/* Remind Before Renewal Toggle */}
                                <div className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
                                    <div className="flex items-center gap-3">
                                        <Bell size={20} className="text-blue-600 dark:text-blue-400" />
                                        <div>
                                            <p className="text-sm font-semibold text-foreground">Renewal Reminder</p>
                                            <p className="text-xs text-muted-foreground">Get notified 3 days before</p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => setFormData({ ...formData, remindBeforeRenewal: !formData.remindBeforeRenewal })}
                                        className={cn(
                                            "relative w-12 h-6 rounded-full transition-colors",
                                            formData.remindBeforeRenewal ? "bg-blue-600" : "bg-gray-300 dark:bg-gray-600"
                                        )}
                                    >
                                        <span
                                            className={cn(
                                                "absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform",
                                                formData.remindBeforeRenewal && "translate-x-6"
                                            )}
                                        />
                                    </button>
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="sticky bottom-0 bg-white dark:bg-zinc-900 border-t border-black/5 dark:border-white/5 p-6 flex gap-3">
                                <button
                                    onClick={onClose}
                                    className="flex-1 py-3 px-4 bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 rounded-xl font-medium transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSave}
                                    className="flex-1 py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium shadow-lg shadow-blue-500/20 transition-all"
                                >
                                    Save Subscription
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
