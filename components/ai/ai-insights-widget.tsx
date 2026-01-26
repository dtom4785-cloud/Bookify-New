"use client";

import { useState, useEffect } from "react";
import { GlassCard } from "@/components/ui/glass-card";
import { GlassButton } from "@/components/ui/glass-button";
import { motion, AnimatePresence } from "framer-motion";
import {
    Sparkles, TrendingUp, TrendingDown, AlertTriangle,
    CheckCircle, Info, Lightbulb, RefreshCw, Loader2
} from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/supabase";

interface FinancialInsight {
    type: "success" | "warning" | "danger" | "info";
    title: string;
    message: string;
    suggestion?: string;
}

interface AIAnalysis {
    totalIncome: number;
    totalExpenses: number;
    netProfit: number;
    profitMargin: number;
    insights: FinancialInsight[];
    predictions: {
        nextMonthExpenses: number;
        nextMonthIncome: number;
        cashFlowTrend: "improving" | "declining" | "stable";
    };
    recommendations: string[];
}

export function AIInsightsWidget() {
    const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [userId, setUserId] = useState<string | null>(null);

    useEffect(() => {
        // Get current user
        const getUser = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (session?.user) {
                setUserId(session.user.id);
            }
        };
        getUser();
    }, []);

    const fetchInsights = async () => {
        if (!userId) return;

        setIsLoading(true);
        setError(null);

        try {
            const response = await fetch('/api/ai-insights', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to fetch insights');
            }

            const data = await response.json();
            setAnalysis(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load AI insights');
            console.error('AI Insights Error:', err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (userId) {
            fetchInsights();
        }
    }, [userId]);

    const getInsightIcon = (type: string) => {
        switch (type) {
            case "success": return <CheckCircle className="text-green-500" size={20} />;
            case "warning": return <AlertTriangle className="text-yellow-500" size={20} />;
            case "danger": return <AlertTriangle className="text-red-500" size={20} />;
            default: return <Info className="text-blue-500" size={20} />;
        }
    };

    const getTrendIcon = (trend: string) => {
        switch (trend) {
            case "improving": return <TrendingUp className="text-green-500" size={16} />;
            case "declining": return <TrendingDown className="text-red-500" size={16} />;
            default: return <div className="w-4 h-0.5 bg-gray-400" />;
        }
    };

    if (error) {
        return (
            <GlassCard className="p-6 border border-black/5 dark:border-white/5">
                <div className="flex items-center gap-3 mb-4">
                    <Sparkles className="text-purple-500" size={24} />
                    <h3 className="font-bold text-lg">AI Financial Insights</h3>
                </div>
                <div className="text-center py-8">
                    <AlertTriangle className="mx-auto mb-3 text-yellow-500" size={32} />
                    <p className="text-sm text-muted-foreground mb-4">{error}</p>
                    <GlassButton onClick={fetchInsights} className="bg-black text-white hover:bg-black/90">
                        Try Again
                    </GlassButton>
                </div>
            </GlassCard>
        );
    }

    return (
        <GlassCard className="p-6 border border-black/5 dark:border-white/5">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                        <Sparkles className="text-white" size={20} />
                    </div>
                    <div>
                        <h3 className="font-bold text-lg">AI Financial Insights</h3>
                        <p className="text-xs text-muted-foreground">Powered by Google Gemini</p>
                    </div>
                </div>
                <GlassButton
                    onClick={fetchInsights}
                    disabled={isLoading}
                    className="bg-black/5 hover:bg-black/10 dark:bg-white/5 dark:hover:bg-white/10"
                >
                    {isLoading ? <Loader2 className="animate-spin" size={16} /> : <RefreshCw size={16} />}
                </GlassButton>
            </div>

            {isLoading && !analysis ? (
                <div className="flex flex-col items-center justify-center py-12">
                    <Loader2 className="animate-spin text-purple-500 mb-4" size={40} />
                    <p className="text-sm text-muted-foreground">Analyzing your financial data...</p>
                </div>
            ) : analysis ? (
                <div className="space-y-6">
                    {/* Financial Summary */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl">
                            <p className="text-xs font-medium text-muted-foreground mb-1">Net Profit</p>
                            <p className={cn("text-2xl font-bold", analysis.netProfit >= 0 ? "text-green-600" : "text-red-600")}>
                                ${Math.abs(analysis.netProfit).toLocaleString()}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                                {analysis.profitMargin.toFixed(1)}% margin
                            </p>
                        </div>
                        <div className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl">
                            <p className="text-xs font-medium text-muted-foreground mb-1">Cash Flow Trend</p>
                            <div className="flex items-center gap-2 mt-2">
                                {getTrendIcon(analysis.predictions.cashFlowTrend)}
                                <p className="text-lg font-bold capitalize">{analysis.predictions.cashFlowTrend}</p>
                            </div>
                        </div>
                    </div>

                    {/* Key Insights */}
                    <div>
                        <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
                            <Info size={16} className="text-blue-500" />
                            Key Insights
                        </h4>
                        <div className="space-y-3">
                            <AnimatePresence>
                                {analysis.insights.map((insight, idx) => (
                                    <motion.div
                                        key={idx}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: idx * 0.1 }}
                                        className={cn(
                                            "p-4 rounded-xl border-l-4",
                                            insight.type === "success" && "bg-green-50 dark:bg-green-900/20 border-green-500",
                                            insight.type === "warning" && "bg-yellow-50 dark:bg-yellow-900/20 border-yellow-500",
                                            insight.type === "danger" && "bg-red-50 dark:bg-red-900/20 border-red-500",
                                            insight.type === "info" && "bg-blue-50 dark:bg-blue-900/20 border-blue-500"
                                        )}
                                    >
                                        <div className="flex items-start gap-3">
                                            {getInsightIcon(insight.type)}
                                            <div className="flex-1">
                                                <p className="font-semibold text-sm mb-1">{insight.title}</p>
                                                <p className="text-xs text-muted-foreground mb-2">{insight.message}</p>
                                                {insight.suggestion && (
                                                    <p className="text-xs font-medium text-foreground bg-white/50 dark:bg-black/20 px-2 py-1 rounded">
                                                        💡 {insight.suggestion}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                    </div>

                    {/* Recommendations */}
                    {analysis.recommendations.length > 0 && (
                        <div>
                            <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
                                <Lightbulb size={16} className="text-yellow-500" />
                                AI Recommendations
                            </h4>
                            <ul className="space-y-2">
                                {analysis.recommendations.map((rec, idx) => (
                                    <motion.li
                                        key={idx}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.3 + idx * 0.1 }}
                                        className="flex items-start gap-2 text-sm"
                                    >
                                        <CheckCircle size={16} className="text-green-500 mt-0.5 shrink-0" />
                                        <span className="text-muted-foreground">{rec}</span>
                                    </motion.li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* Predictions */}
                    <div className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl">
                        <h4 className="font-semibold text-sm mb-3">Next Month Forecast</h4>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <p className="text-xs text-muted-foreground mb-1">Expected Income</p>
                                <p className="font-bold text-green-600">${analysis.predictions.nextMonthIncome.toLocaleString()}</p>
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground mb-1">Expected Expenses</p>
                                <p className="font-bold text-red-600">${analysis.predictions.nextMonthExpenses.toLocaleString()}</p>
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="text-center py-8">
                    <Sparkles className="mx-auto mb-3 text-purple-500" size={32} />
                    <p className="text-sm text-muted-foreground mb-4">No data available yet</p>
                    <p className="text-xs text-muted-foreground">Add transactions to get AI-powered insights</p>
                </div>
            )}
        </GlassCard>
    );
}
