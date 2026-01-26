import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(request: NextRequest) {
    try {
        const { messages, userId } = await request.json();

        if (!messages || !Array.isArray(messages)) {
            return NextResponse.json({ error: 'Messages array required' }, { status: 400 });
        }

        // Get auth token
        const authHeader = request.headers.get('authorization');
        if (!authHeader || !userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Create Supabase client
        const supabase = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
            {
                global: { headers: { Authorization: authHeader } }
            }
        );

        // Fetch user's transaction data for context
        const { data: transactions } = await supabase
            .from('transactions')
            .select('*')
            .eq('user_id', userId)
            .order('date', { ascending: false })
            .limit(100);

        // Calculate financial metrics
        const totalIncome = transactions?.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0) || 0;
        const totalExpense = transactions?.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0) || 0;
        const netIncome = totalIncome - totalExpense;

        // Group by category
        const byCategory = transactions?.reduce((acc, t) => {
            if (t.type === 'expense') {
                acc[t.category] = (acc[t.category] || 0) + t.amount;
            }
            return acc;
        }, {} as Record<string, number>) || {};

        const topCategories = Object.entries(byCategory)
            .sort((a, b) => (b[1] as number) - (a[1] as number))
            .slice(0, 5)
            .map(([cat, amt]) => `${cat}: $${(amt as number).toFixed(2)}`);

        // Build context for AI
        const financialContext = `
You are FinAI, a financial assistant for Bookify. You have access to the user's financial data.

**User's Financial Summary:**
- Total Income: $${totalIncome.toFixed(2)}
- Total Expenses: $${totalExpense.toFixed(2)}
- Net Income: $${netIncome.toFixed(2)}
- Number of Transactions: ${transactions?.length || 0}
- Top Expense Categories: ${topCategories.join(', ') || 'None yet'}

**Instructions:**
- Be concise and helpful
- Provide actionable financial advice
- Use the data above to give personalized insights
- Format numbers clearly with $ signs
- If asked about tax, estimate 20% of net income as tax liability
- Be encouraging and positive
- If the user asks about something you don't have data for, politely say so
`;

        // Prepare conversation for Gemini
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

        const chat = model.startChat({
            history: [
                {
                    role: 'user',
                    parts: [{ text: financialContext }]
                },
                {
                    role: 'model',
                    parts: [{ text: 'Understood. I have access to the financial data and will provide helpful, personalized advice.' }]
                },
                ...messages.slice(0, -1).map((msg: any) => ({
                    role: msg.role === 'user' ? 'user' : 'model',
                    parts: [{ text: msg.content }]
                }))
            ]
        });

        // Get last user message
        const lastMessage = messages[messages.length - 1];
        if (lastMessage.role !== 'user') {
            return NextResponse.json({ error: 'Last message must be from user' }, { status: 400 });
        }

        // Generate response
        const result = await chat.sendMessage(lastMessage.content);
        const response = result.response.text();

        return NextResponse.json({
            message: response,
            success: true
        });

    } catch (error: any) {
        console.error('[AI Chat Error]:', error);
        return NextResponse.json(
            { error: 'Failed to generate response', details: error.message },
            { status: 500 }
        );
    }
}
