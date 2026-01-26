import { NextResponse } from 'next/server';
import { getSmartSuggestions } from '@/lib/gemini';
import { supabase } from '@/lib/supabase';

export async function POST(req: Request) {
    try {
        const { userId } = await req.json();

        if (!userId) {
            return NextResponse.json({ error: 'User ID required' }, { status: 400 });
        }

        // Fetch recent transactions
        const { data: transactions, error } = await supabase
            .from('transactions')
            .select('*')
            .eq('user_id', userId)
            .eq('type', 'expense')
            .order('date', { ascending: false })
            .limit(50);

        if (error || !transactions || transactions.length === 0) {
            return NextResponse.json({
                suggestions: [
                    "Start tracking your expenses to get personalized suggestions",
                    "Set up recurring transaction tracking",
                    "Connect your bank for automatic insights"
                ]
            });
        }

        const suggestions = await getSmartSuggestions(transactions);

        return NextResponse.json({ suggestions });
    } catch (error) {
        console.error('Suggestions API Error:', error);
        return NextResponse.json({
            error: 'Failed to generate suggestions',
            suggestions: []
        }, { status: 500 });
    }
}
