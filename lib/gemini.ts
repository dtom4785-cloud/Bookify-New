// lib/gemini.ts - AI Service for Financial Analysis
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY || process.env.GEMINI_API_KEY || "");

export interface FinancialInsight {
    type: "success" | "warning" | "danger" | "info";
    title: string;
    message: string;
    suggestion?: string;
}

export interface SpendingAnalysis {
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

/**
 * Analyzes user's financial data and provides AI-powered insights
 */
export async function analyzeFinancialData(transactions: any[]): Promise<SpendingAnalysis> {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    // Calculate basic metrics
    const totalIncome = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);

    const totalExpenses = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + Math.abs(t.amount), 0);

    const netProfit = totalIncome - totalExpenses;
    const profitMargin = totalIncome > 0 ? (netProfit / totalIncome) * 100 : 0;

    // Prepare data for AI analysis
    const categoryBreakdown = transactions
        .filter(t => t.type === 'expense')
        .reduce((acc, t) => {
            acc[t.category] = (acc[t.category] || 0) + Math.abs(t.amount);
            return acc;
        }, {} as Record<string, number>);

    const prompt = `
You are a financial advisor analyzing a small business's financial data. Provide actionable insights.

**Financial Summary:**
- Total Income: $${totalIncome.toFixed(2)}
- Total Expenses: $${totalExpenses.toFixed(2)}
- Net Profit: $${netProfit.toFixed(2)}
- Profit Margin: ${profitMargin.toFixed(1)}%

**Expense Breakdown by Category:**
${Object.entries(categoryBreakdown).map(([cat, amt]) => `- ${cat}: $${Number(amt).toFixed(2)}`).join('\n')}

**Recent Transactions (last 10):**
${transactions.slice(0, 10).map(t => `${t.date}: ${t.description} - $${t.amount} (${t.type})`).join('\n')}

Provide a JSON response with:
1. **insights**: Array of 3-5 key insights (type: "success"/"warning"/"danger"/"info", title, message, suggestion)
2. **predictions**: Estimate next month's income/expenses and cash flow trend ("improving"/"declining"/"stable")
3. **recommendations**: Array of 3-5 specific, actionable recommendations to improve profitability

Format as valid JSON only, no markdown.
`;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        // Extract JSON from response (handle markdown code blocks)
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
            throw new Error("Invalid AI response format");
        }

        const aiAnalysis = JSON.parse(jsonMatch[0]);

        return {
            totalIncome,
            totalExpenses,
            netProfit,
            profitMargin,
            insights: aiAnalysis.insights || [],
            predictions: aiAnalysis.predictions || {
                nextMonthExpenses: totalExpenses * 1.05,
                nextMonthIncome: totalIncome * 1.02,
                cashFlowTrend: "stable"
            },
            recommendations: aiAnalysis.recommendations || []
        };
    } catch (error) {
        console.error("AI Analysis Error:", error);

        // Fallback to rule-based insights if AI fails
        return {
            totalIncome,
            totalExpenses,
            netProfit,
            profitMargin,
            insights: generateFallbackInsights(totalIncome, totalExpenses, netProfit, profitMargin),
            predictions: {
                nextMonthExpenses: totalExpenses * 1.05,
                nextMonthIncome: totalIncome * 1.02,
                cashFlowTrend: netProfit > 0 ? "improving" : "declining"
            },
            recommendations: [
                "Review your largest expense categories for potential savings",
                "Consider automating recurring transactions",
                "Set up budget alerts for overspending"
            ]
        };
    }
}

/**
 * Categorizes a transaction using AI
 */
export async function categorizeTransaction(description: string, amount: number): Promise<string> {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    const prompt = `
Categorize this business transaction into ONE of these categories:
[Food, Transport, Utilities, Entertainment, Health, Shopping, Salary, Marketing, Software, Office Supplies, Rent, Insurance, Consulting, Equipment, Other]

Transaction: "${description}"
Amount: $${amount}

Return ONLY the category name, nothing else.
`;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const category = response.text().trim();
        return category;
    } catch (error) {
        console.error("Categorization Error:", error);
        return "Other";
    }
}

/**
 * Generates smart spending suggestions based on patterns
 */
export async function getSmartSuggestions(transactions: any[]): Promise<string[]> {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    const recentExpenses = transactions
        .filter(t => t.type === 'expense')
        .slice(0, 20)
        .map(t => `${t.description}: $${t.amount}`)
        .join('\n');

    const prompt = `
Analyze these recent business expenses and provide 5 specific, actionable cost-saving suggestions:

${recentExpenses}

Return as a JSON array of strings. Each suggestion should be specific and actionable.
Example: ["Switch to annual billing for software subscriptions to save 20%", "Negotiate bulk discount with your top vendor"]

Return ONLY the JSON array, no markdown.
`;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        const jsonMatch = text.match(/\[[\s\S]*\]/);
        if (!jsonMatch) {
            throw new Error("Invalid response format");
        }

        return JSON.parse(jsonMatch[0]);
    } catch (error) {
        console.error("Suggestions Error:", error);
        return [
            "Review recurring subscriptions for unused services",
            "Negotiate better rates with frequent vendors",
            "Consider switching to annual billing for software"
        ];
    }
}

// Fallback insights when AI is unavailable
function generateFallbackInsights(
    income: number,
    expenses: number,
    profit: number,
    margin: number
): FinancialInsight[] {
    const insights: FinancialInsight[] = [];

    if (margin > 20) {
        insights.push({
            type: "success",
            title: "Healthy Profit Margin",
            message: `Your profit margin of ${margin.toFixed(1)}% is excellent!`,
            suggestion: "Consider reinvesting profits into growth opportunities"
        });
    } else if (margin < 10 && margin > 0) {
        insights.push({
            type: "warning",
            title: "Low Profit Margin",
            message: `Your profit margin is only ${margin.toFixed(1)}%`,
            suggestion: "Review expenses and look for cost-cutting opportunities"
        });
    } else if (profit < 0) {
        insights.push({
            type: "danger",
            title: "Operating at a Loss",
            message: `You're losing $${Math.abs(profit).toFixed(2)} this period`,
            suggestion: "Urgent: Review all expenses and consider revenue strategies"
        });
    }

    if (expenses > income * 0.8) {
        insights.push({
            type: "warning",
            title: "High Expense Ratio",
            message: "Expenses are consuming over 80% of your income",
            suggestion: "Identify and reduce non-essential spending"
        });
    }

    return insights;
}
