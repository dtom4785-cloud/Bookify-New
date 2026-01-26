import { NextResponse } from 'next/server';
import crypto from 'crypto';

const SHOPIFY_API_KEY = process.env.SHOPIFY_API_KEY;
const SHOPIFY_SCOPES = 'read_orders,read_products,read_customers,read_analytics,read_financials';
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const shop = searchParams.get('shop');

    if (!shop) {
        return NextResponse.json({ error: 'Missing shop parameter' }, { status: 400 });
    }

    // Basic security check for shop domain
    const shopRegex = /^[a-zA-Z0-9][a-zA-Z0-9-]*\.myshopify\.com$/;
    if (!shopRegex.test(shop)) {
        return NextResponse.json({ error: 'Invalid shop domain. Use format: store.myshopify.com' }, { status: 400 });
    }

    const redirectUri = `${APP_URL}/api/shopify/callback`;
    const nonce = crypto.randomBytes(16).toString('hex');

    // Install URL
    const installUrl = `https://${shop}/admin/oauth/authorize?client_id=${SHOPIFY_API_KEY}&scope=${SHOPIFY_SCOPES}&redirect_uri=${encodeURIComponent(redirectUri)}&state=${nonce}`;

    return NextResponse.json({ url: installUrl });
}
