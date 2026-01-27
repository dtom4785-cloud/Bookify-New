import { NextResponse } from 'next/server';
import { analyzeFinancialData } from '@/lib/gemini';
import { createServerSideClient } from '@/lib/supabase-server';

export async function POST(req: Request) {
    try {
        const { userId } = await req.json();

        if (!userId) {
            return NextResponse.json({ error: 'User ID required' }, { status: 400 });
        }

        // Initialize Supabase client
        const supabase = createServerSideClient();

        // Fetch user's transactions from Supabase
        const { data: transactions, error } = await supabase
            .from('transactions')
            .select('*')
            .eq('user_id', userId)
            .order('date', { ascending: false })
            .limit(100); // Analyze last 100 transactions

        if (error) {
            console.error('Database error:', error);
            return NextResponse.json({ error: 'Failed to fetch transactions' }, { status: 500 });
        }

        if (!transactions || transactions.length === 0) {
            return NextResponse.json({
                error: 'No transactions found',
                message: 'Add some transactions to get AI insights'
            }, { status: 404 });
        }

        // Get AI analysis
        const analysis = await analyzeFinancialData(transactions);

        return NextResponse.json(analysis);
    } catch (error) {
        console.error('AI Analysis API Error:', error);
        return NextResponse.json({
            error: 'AI analysis failed',
            details: error instanceof Error ? error.message : 'Unknown error'
        }, { status: 500 });
    }
}
