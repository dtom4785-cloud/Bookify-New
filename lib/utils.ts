import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import {
    Home, ShoppingCart, Car, Zap, Utensils, ShoppingBag,
    Smartphone, Heart, Music, Film, AlertCircle, Briefcase,
    ArrowUpRight, ArrowDownRight, Coffee
} from "lucide-react";
import React from "react";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

export function exportToCSV(data: any[], filename: string) {
    if (!data || !data.length) return;

    // Helper to format headers
    const formatHeader = (header: string) => {
        return header
            .split('_')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    };

    // Helper to format values
    const formatValue = (key: string, value: any) => {
        if (value === null || value === undefined) return '';
        if (key.includes('date') || key.includes('created_at')) {
            return new Date(value).toLocaleDateString('en-US', {
                year: 'numeric', month: 'short', day: 'numeric'
            });
        }
        if (key.includes('amount') || key.includes('price') || key.includes('total')) {
            return typeof value === 'number'
                ? `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                : value;
        }
        return value;
    };

    const headers = Object.keys(data[0]);
    const csvContent = [
        headers.map(formatHeader).join(','), // Formatted Headers
        ...data.map(row => headers.map(fieldName => {
            const val = formatValue(fieldName, row[fieldName]);
            // Escape quotes and wrap in quotes if string contains comma
            const stringVal = String(val);
            return stringVal.includes(',') ? `"${stringVal}"` : stringVal;
        }).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `${filename}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}

export function getCategoryIcon(category: string) {
    const cat = category.toLowerCase();
    if (cat.includes('home') || cat.includes('rent') || cat.includes('housing')) return React.createElement(Home, { size: 16 });
    if (cat.includes('food') || cat.includes('grocery') || cat.includes('groceries')) return React.createElement(ShoppingCart, { size: 16 });
    if (cat.includes('transport') || cat.includes('car') || cat.includes('fuel') || cat.includes('gas')) return React.createElement(Car, { size: 16 });
    if (cat.includes('utility') || cat.includes('electric') || cat.includes('internet') || cat.includes('bill')) return React.createElement(Zap, { size: 16 });
    if (cat.includes('dining') || cat.includes('restaurant') || cat.includes('coffee')) return React.createElement(Coffee, { size: 16 });
    if (cat.includes('shop') || cat.includes('amazon') || cat.includes('store')) return React.createElement(ShoppingBag, { size: 16 });
    if (cat.includes('mobile') || cat.includes('phone')) return React.createElement(Smartphone, { size: 16 });
    if (cat.includes('health') || cat.includes('gym') || cat.includes('medical')) return React.createElement(Heart, { size: 16 });
    if (cat.includes('entertainment') || cat.includes('movie') || cat.includes('netflix')) return React.createElement(Film, { size: 16 });
    if (cat.includes('work') || cat.includes('business') || cat.includes('salary')) return React.createElement(Briefcase, { size: 16 });
    return React.createElement(AlertCircle, { size: 16 });
}

export function formatCurrency(amount: number) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
    }).format(amount);
}
