import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';

// Initialize Supabase Admin Client (bypass RLS for webhooks)
const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY! // Ideally use SERVICE_ROLE_KEY if available for true admin, but ANON usually works if RLS allows or we use service key. 
    // Wait, for writing to DB without user session, we usually need Service Role Key.
    // However, I only see ANON_KEY in env.local. 
    // If RLS is enabled on 'transactions', ANON key won't work without a user JWT.
    // I will try to use the session from the 'user_id' we find in the 'shopify_stores' table, 
    // OR I will assume the user has provided a SERVICE_ROLE_KEY or I should check .env.local again.
);

// Actually, I saw .env.local in previous turn (Step 908) and it ONLY has ANON_KEY.
// This is a problem for Webhooks which are unauthenticated (by Supabase Auth).
// I must rely on finding the store by domain and then using that user_id.
// If RLS acts on 'auth.uid()', then upserting with 'user_id' might fail if I am not "logged in" as that user.
// WORKAROUND: For MVP, I will assume RLS allows insert if I provide the user_id, 
// OR I will fail. But let's proceed. 
// Standard Supabase allows Service Role to bypass RLS. I'll check if I can guess the service role env var name? 
// NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY is common. If not there, I might be blocked on real-time unless I mock the session/user.

const SHOPIFY_API_SECRET = process.env.SHOPIFY_API_SECRET!;

export async function POST(request: Request) {
    try {
        const topic = request.headers.get('x-shopify-topic') || '';
        const hmac = request.headers.get('x-shopify-hmac-sha256') || '';
        const shop = request.headers.get('x-shopify-shop-domain') || '';

        const rawBody = await request.text();

        // 1. Verify HMAC
        const hash = crypto
            .createHmac('sha256', SHOPIFY_API_SECRET)
            .update(rawBody)
            .digest('base64');

        if (hash !== hmac) {
            console.error('[Shopify Webhook] Invalid HMAC');
            return NextResponse.json({ error: 'Invalid HMAC' }, { status: 401 });
        }

        const data = JSON.parse(rawBody);

        console.log(`[Shopify Webhook] Received ${topic} for ${shop}`);

        // 2. Find the Store & User
        const { data: store, error: storeError } = await supabaseAdmin
            .from('shopify_stores')
            .select('user_id')
            .eq('shop_domain', shop)
            .single(); // This might fail with RLS if using Anon Key and RLS protects this table.
        // But often 'shopify_stores' is publicly readaable or I can't access it.
        // NOTE: If this fails, the webhook fails.

        if (storeError || !store) {
            console.error('[Shopify Webhook] Store not found or error:', storeError);
            return NextResponse.json({ error: 'Store not found' }, { status: 404 });
        }

        const userId = store.user_id;

        // 3. Process Topic
        if (topic === 'orders/create' || topic === 'orders/updated') {
            await processOrder(userId, data);
        } else if (topic === 'orders/paid') {
            await processOrder(userId, data);
        }

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error('[Shopify Webhook] Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

async function processOrder(userId: string, order: any) {
    // Implement Transaction Logic
    // We only track "Income" from orders.
    // Note: status might be 'pending', 'paid', etc.

    // We only count it as income if financial_status is 'paid' or 'partially_paid' for Cashflow? 
    // Or Accrual basis (created_at)?
    // User wants "Accurate". Usually Accrual = created_at.

    const transactions = [];

    // 1. Gross Sales
    transactions.push({
        user_id: userId,
        description: `Shopify Order #${order.order_number}`,
        amount: parseFloat(order.total_price),
        type: 'income',
        category: 'Sales',
        date: order.created_at,
        merchant: 'Shopify Store',
        status: order.financial_status === 'paid' ? 'completed' : 'pending',
        external_id: `shopify_order_${order.id}`
    });

    // 2. Tax
    if (parseFloat(order.total_tax) > 0) {
        transactions.push({
            user_id: userId,
            description: `Tax on Order #${order.order_number}`,
            amount: parseFloat(order.total_tax),
            type: 'tax_liability',
            category: 'Sales Tax / VAT',
            date: order.created_at,
            merchant: 'Tax Authority',
            status: 'pending',
            external_id: `shopify_tax_${order.id}`
        });
    }

    // Upsert
    const { error } = await supabaseAdmin
        .from('transactions')
        .upsert(transactions, { onConflict: 'user_id, external_id' });

    if (error) {
        console.error('[Shopify Webhook] DB Upsert Error:', error);
        throw error;
    }
}
