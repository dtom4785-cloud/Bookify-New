import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    const cookieStore = await cookies();

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                getAll() { return cookieStore.getAll() },
                setAll(cookiesToSet) {
                    try {
                        cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
                    } catch { }
                },
            },
        }
    );

    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        // Fetch transactions for Shopify
        // Filter by source or merchant implied by Sync logic (Merchant = 'Shopify Store' or 'Shopify Payments')
        const { data: transactions, error } = await supabase
            .from('transactions')
            .select('*')
            .eq('user_id', session.user.id)
            // Fix: 'merchant' column might not exist, use description which contains "Shopify Order..." or "Shopify Fee..."
            .or('description.ilike.%Shopify%,category.eq.Shopify Fees,category.eq.Sales')
            .order('date', { ascending: true }); // Ordered for charts

        if (error) throw error;

        // Aggregation Logic
        const stats = {
            gross_sales: 0,
            orders_count: 0,
            fees: 0,
            refunds: 0, // Need to identify refunds if any
            net_sales: 0,
            shipping: 0, // Placeholder if we don't separate it
            tax: 0, // Placeholder
            avg_order_value: 0,
            sales_over_time: [] as any[],
            sales_by_channel: [] as any[]
        };

        const salesByHour: Record<string, number> = {};

        transactions?.forEach(tx => {
            const amount = Number(tx.amount);

            if (tx.type === 'income') {
                stats.gross_sales += amount;
                stats.orders_count += 1;

                // Chart Data (Simple Hourly Bucketing for last 24h or Daily for longer?)
                // Let's do simple Date bucketing
                const dateKey = new Date(tx.date).toLocaleDateString(); // Day
                // Or Hour if date is today?
                // Let's make 'sales_over_time' be the raw list for the chart to process, 
                // OR pre-process into 24h buckets if the UI expects it.
                // The UI mock has "12AM 4AM...".

                // Let's bucket by hour for simplicity of the demo chart
                const dateObj = new Date(tx.date);
                const hour = dateObj.getHours();
                const hourKey = `${hour}:00`; // simplistic, mixes days if range > 24h

                // Better: If we fetch range, we bucket appropriately. 
                // For now, let's just return the raw or lightly aggregated.

                // Actually, let's just accumulate total sales
            } else if (tx.type === 'expense') {
                stats.fees += amount;
            }
        });

        stats.net_sales = stats.gross_sales - stats.fees; // Simple Net
        stats.avg_order_value = stats.orders_count > 0 ? stats.gross_sales / stats.orders_count : 0;

        // Construct Chart Data (Distribution over the day - Average or Last 24h?)
        // Mocking the chart shape with real total? No, use real distribution.
        // If 0 orders, we return 0s.

        // Let's generate a 24h bucket array from the real data (if any).
        // If data spans multiple days, this "Hourly" view might overlay them or we just take last 24h.
        // Let's take ALL fetched transactions and bucket by hour (0-23).
        // Initialize hourly buckets (0-23)
        const hourlyBuckets = new Array(24).fill(0);
        transactions?.forEach(tx => {
            if (tx.type === 'income') {
                const h = new Date(tx.date).getHours();
                hourlyBuckets[h] += Number(tx.amount);
            }
        });

        // Format for Recharts: { time: '1AM', sales: 123 }
        stats.sales_over_time = hourlyBuckets.map((val: number, idx: number) => {
            const ampm = idx >= 12 ? 'PM' : 'AM';
            const h = idx % 12 || 12;
            return { time: `${h} ${ampm}`, sales: val };
        }).filter((_: any, i: number) => i % 4 === 0); // Decimate for cleaner chart (every 4h) like mock

        return NextResponse.json(stats);

    } catch (error: any) {
        console.error('Analytics Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
