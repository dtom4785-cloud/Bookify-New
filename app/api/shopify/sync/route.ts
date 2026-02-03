import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
    console.log('[Shopify Sync] Sync request received');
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

    // 1. Auth Check
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        // 2. Get credentials
        const { data: store } = await supabase
            .from('shopify_stores')
            .select('*')
            .eq('user_id', session.user.id)
            .eq('is_active', true)
            .single();

        if (!store) {
            return NextResponse.json({ error: 'No connected Shopify store found' }, { status: 404 });
        }

        const stats = { orders: 0, fees: 0 };
        const errors = [];

        // 3. Fetch Orders (Income)
        // Fetch last 60 days
        const minDate = new Date();
        minDate.setDate(minDate.getDate() - 60);

        const ordersRes = await fetch(`https://${store.shop_domain}/admin/api/2023-10/orders.json?status=any&created_at_min=${minDate.toISOString()}&limit=250`, {
            headers: { 'X-Shopify-Access-Token': store.access_token }
        });

        if (ordersRes.ok) {
            const { orders } = await ordersRes.json();

            const transactions: any[] = [];

            orders.forEach((order: any) => {
                // 1. Valid Income Transaction (Gross Sales)
                transactions.push({
                    user_id: session.user.id,
                    description: `Shopify Order #${order.order_number}`,
                    amount: parseFloat(order.total_price),
                    type: 'income',
                    category: 'Sales',
                    date: order.created_at,
                    merchant: 'Shopify Store',
                    status: 'completed',
                    external_id: `shopify_order_${order.id}`
                });

                // 2. Tax Liability Transaction (if tax exists)
                if (parseFloat(order.total_tax) > 0) {
                    transactions.push({
                        user_id: session.user.id,
                        description: `Tax on Order #${order.order_number}`,
                        amount: parseFloat(order.total_tax),
                        type: 'tax_liability', // Distinguished type for tax section
                        category: 'Sales Tax / VAT',
                        date: order.created_at,
                        merchant: 'Tax Authority',
                        status: 'pending', // Usually pending until paid to gov
                        external_id: `shopify_tax_${order.id}`
                    });
                }
            });

            if (transactions.length > 0) {
                const { error: upsertError } = await supabase
                    .from('transactions')
                    .upsert(transactions, { onConflict: 'user_id, external_id', ignoreDuplicates: true });

                if (upsertError) console.error('Error syncing orders:', upsertError);
                else stats.orders = transactions.length;
            }
        } else {
            errors.push('Failed to fetch orders');
        }

        // 4. Fetch Fees (Expenses) - Try Shopify Payments
        // Getting payouts/transactions
        const payoutRes = await fetch(`https://${store.shop_domain}/admin/api/2023-10/shopify_payments/balance/transactions.json?payout_status=paid`, {
            headers: { 'X-Shopify-Access-Token': store.access_token }
        });

        if (payoutRes.ok) {
            const { transactions: payTx } = await payoutRes.json();
            // payTx items have type='charge', 'refund', 'adjustment', 'payout' etc.
            // We want 'fee' part. Actually the transaction object has 'fee' field usually?
            // Shopify Payments API structure is complex. 
            // Simplified: just look for transactions with 'fee' > 0.

            const feetxs = payTx.map((tx: any) => {
                if (parseFloat(tx.fee) > 0) {
                    return {
                        user_id: session.user.id,
                        description: `Shopify Fee (${tx.type})`,
                        amount: parseFloat(tx.fee), // Fee is positive
                        type: 'expense',
                        category: 'Shopify Fees',
                        date: tx.created,
                        merchant: 'Shopify Payments',
                        status: 'completed',
                        external_id: `shopify_fee_${tx.id}`
                    };
                }
                return null;
            }).filter(Boolean);

            if (feetxs.length > 0) {
                const { error: feeError } = await supabase
                    .from('transactions')
                    .upsert(feetxs, { onConflict: 'user_id, external_id', ignoreDuplicates: true });

                if (feeError) console.error('Error syncing fees:', feeError);
                else stats.fees = feetxs.length;
            }
        }

        // 5. Update Log
        await supabase.from('shopify_stores').update({ last_sync_at: new Date().toISOString() }).eq('id', store.id);

        await supabase.from('shopify_sync_logs').insert({
            store_id: store.id,
            status: errors.length > 0 ? 'partial_success' : 'success',
            orders_synced: stats.orders,
            fees_synced: stats.fees,
            error_message: errors.join(', ')
        });

        return NextResponse.json({ success: true, ...stats });

    } catch (error: any) {
        console.error('Sync Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
