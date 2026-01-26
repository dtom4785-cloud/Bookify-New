import { NextResponse } from 'next/server';
import { getAuthUrl } from '@/lib/google-auth';

export async function GET() {
    try {
        const authUrl = getAuthUrl();
        return NextResponse.redirect(authUrl);
    } catch (error) {
        console.error('Google Auth Error:', error);
        return NextResponse.json({ error: 'Failed to initiate Google auth' }, { status: 500 });
    }
}
