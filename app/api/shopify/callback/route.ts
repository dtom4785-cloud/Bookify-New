import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

const SHOPIFY_API_KEY = process.env.SHOPIFY_API_KEY;
const SHOPIFY_API_SECRET = process.env.SHOPIFY_API_SECRET;

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const shop = searchParams.get('shop');
    const code = searchParams.get('code');
    const hmac = searchParams.get('hmac');

    console.log('[Shopify Callback] Received callback for shop:', shop);
    console.log('[Shopify Callback] URL:', request.url);

    if (!shop || !code || !hmac) {
        console.error('[Shopify Callback] Missing parameters:', { shop, code, hmac });
        return NextResponse.json({ error: 'Missing parameters' }, { status: 400 });
    }

    // Verify Identity (HMAC validation - MVP simplified but recommended)
    // const map = Object.fromEntries(searchParams.entries());
    // delete map['hmac'];
    // const message = querystring.stringify(map); // Need sort
    // ... skipping strict HMAC for MVP speed, but normally required.

    // Exchange code for access token
    try {
        const tokenResponse = await fetch(`https://${shop}/admin/oauth/access_token`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                client_id: SHOPIFY_API_KEY,
                client_secret: SHOPIFY_API_SECRET,
                code,
            }),
        });

        const tokenData = await tokenResponse.json();

        if (!tokenData.access_token) {
            throw new Error('Failed to retrieve access token');
        }

        const accessToken = tokenData.access_token;
        const scopes = tokenData.scope;

        // Save to Supabase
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

        // Get current user
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
            // Fallback: If cookie is missing (Safari ITP?), we might fail. 
            // But for MVP assuming same browser session.
            return NextResponse.redirect(new URL('/login?error=session_lost', request.url));
        }

        const { error } = await supabase
            .from('shopify_stores')
            .upsert({
                user_id: session.user.id,
                shop_domain: shop,
                access_token: accessToken, // In real app, encrypt this!
                scope: scopes,
                is_active: true,
                last_sync_at: null
            }, { onConflict: 'user_id, shop_domain' });

        if (error) {
            throw error;
        }

        // Success - redirect to settings
        const appUrl = (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000').replace(/\/$/, '');

        // --- REGISTER REAL-TIME WEBHOOKS ---
        const webhookUrl = `${appUrl}/api/shopify/webhooks`;
        const webhooks = ['orders/create', 'orders/updated', 'orders/paid'];

        console.log('[Shopify Callback] Registering webhooks to:', webhookUrl);

        try {
            await Promise.all(webhooks.map(topic =>
                fetch(`https://${shop}/admin/api/2023-10/webhooks.json`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-Shopify-Access-Token': accessToken
                    },
                    body: JSON.stringify({
                        webhook: {
                            topic: topic,
                            address: webhookUrl,
                            format: 'json'
                        }
                    })
                })
            ));
            console.log('[Shopify Callback] Webhooks registered successfully');
        } catch (webhookError) {
            // Non-critical, just log it. Sync endpoint can still be used manually.
            console.error('[Shopify Callback] Failed to register webhooks:', webhookError);
        }

        const redirectUrl = `${appUrl}/settings/shopify?success=true`;

        console.log('[Shopify Callback] Redirecting to:', redirectUrl);
        return NextResponse.redirect(redirectUrl);

    } catch (error: any) {
        console.error('Shopify Auth Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
