import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { generateFinancialAnalytics } from '@/lib/geminiAnalytics';

export async function POST(request: Request) {
    const cookieStore = await cookies();

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                getAll() {
                    return cookieStore.getAll()
                },
                setAll(cookiesToSet) {
                    try {
                        cookiesToSet.forEach(({ name, value, options }) =>
                            cookieStore.set(name, value, options)
                        )
                    } catch {
                        // The `setAll` method was called from a Server Component or Route Handler
                        // where cookies shouldn't be updated.
                    }
                },
            },
        }
    );

    // 1. Auth Check - STRICT
    const { data: { session }, error: authError } = await supabase.auth.getSession();

    if (authError || !session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const userId = session.user.id;

        // 2. Fetch Raw Data
        const { data: transactions, error: txError } = await supabase
            .from('transactions')
            .select('*')
            .eq('user_id', userId);

        // Fetch subscriptions if table exists (assuming it might be empty for now or non-existent using safe handling)
        // For MVP we will just pass empty array if this fails or assumes structure
        // But per prompting, we treat it as if we have data. 
        // Let's assume a basic fetch for now.
        const { data: subscriptions } = await supabase
            .from('subscriptions') // Assumed table name from prompt context (create if missing later)
            .select('*')
            .eq('user_id', userId)
            .maybeSingle(); // Safe fetch if strict rows expected, often list is better.

        // Actually, prompt says 'subscriptions[]', so let's try .select('*')
        const { data: subsList } = await supabase
            .from('subscriptions')
            .select('*')
            .eq('user_id', userId);

        if (txError) throw new Error(txError.message);

        const rawData = {
            transactions: transactions || [],
            subscriptions: subsList || []
        };

        // 3. Process with Gemini
        // We only call Gemini if we have data, otherwise return zeros locally to save cost/latency
        if (rawData.transactions.length === 0) {
            return NextResponse.json({
                totalIncome: 0,
                totalExpenses: 0,
                netProfit: 0,
                profitMargin: 0,
                monthlyRevenue: [],
                categoryBreakdown: {},
                subscriptionsTotal: 0
            });
        }

        const analytics = await generateFinancialAnalytics(rawData);

        return NextResponse.json(analytics);

    } catch (error) {
        console.error("Analytics Route Error:", error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
