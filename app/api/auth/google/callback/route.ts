import { NextResponse } from 'next/server';
import { getTokensFromCode } from '@/lib/google-auth';
import { supabase } from '@/lib/supabase';

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const code = searchParams.get('code');

        if (!code) {
            return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}?error=no_code`);
        }

        // Exchange code for tokens
        const tokens = await getTokensFromCode(code);

        // Get current user
        const { data: { session } } = await supabase.auth.getSession();

        if (session?.user) {
            // Store tokens in database for this user
            await supabase
                .from('user_integrations')
                .upsert({
                    user_id: session.user.id,
                    provider: 'google',
                    access_token: tokens.access_token,
                    refresh_token: tokens.refresh_token,
                    expires_at: tokens.expiry_date
                });
        }

        // Redirect back to app
        return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/settings?google_connected=true`);
    } catch (error) {
        console.error('Google Callback Error:', error);
        return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}?error=auth_failed`);
    }
}
