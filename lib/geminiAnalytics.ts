import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { generateObject } from 'ai';
import { z } from 'zod';

// Define the structured schema for analytics output
const AnalyticsSchema = z.object({
    totalIncome: z.number().describe('Sum of all income transactions'),
    totalExpenses: z.number().describe('Sum of all expense transactions'),
    netProfit: z.number().describe('Total Income minus Total Expenses'),
    profitMargin: z.number().describe('Net Profit divided by Total Income expressed as a percentage (0-100)'),
    monthlyRevenue: z.array(z.object({
        month: z.string().describe('Month name, e.g., "Jan"'),
        revenue: z.number(),
        expenses: z.number(),
        profit: z.number(),
    })).describe('Array of monthly financial data'),
    categoryBreakdown: z.record(z.string(), z.number()).describe('Map of expense categories to total amounts'),
    subscriptionsTotal: z.number().describe('Total recurring subscription costs'),
});

const google = createGoogleGenerativeAI({
    apiKey: process.env.GOOGLE_GEMINI_API_KEY,
});

export async function generateFinancialAnalytics(rawData: { transactions: any[], subscriptions: any[] }) {
    try {
        const { object } = await generateObject({
            model: google('gemini-1.5-flash'),
            schema: AnalyticsSchema,
            prompt: `
        You are a high-precision financial calculation engine.
        Analyze the provided financial data.
        
        INPUT DATA:
        ${JSON.stringify(rawData)}
        
        INSTRUCTIONS:
        1. Calculate "totalIncome" (sum of all positive transactions or type 'income').
        2. Calculate "totalExpenses" (sum of all negative transactions or type 'expense').
        3. Calculate "netProfit" (Income - Expenses).
        4. Calculate "profitMargin" ((Net Profit / Total Income) * 100). If Income is 0, margin is 0.
        5. Aggregate "monthlyRevenue" based on transaction dates.
        6. Group "categoryBreakdown" by expense categories.
        7. Calculate "subscriptionsTotal" from the subscriptions array.
        
        CRITICAL RULES:
        - Return ONLY JSON.
        - No text explanations.
        - Provide rough numeric estimates rounded to the nearest integer for totals. For margins, keep 1 decimal place.
        - Handle empty data gracefully (return 0).
      `,
        });

        return object;
    } catch (error) {
        console.error("Gemini Analytics Error:", error);
        // Fallback or rethrow
        throw new Error("Failed to generate analytics via Gemini");
    }
}
