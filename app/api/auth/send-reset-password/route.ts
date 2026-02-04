import { Resend } from 'resend';
import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

const resend = new Resend(process.env.RESEND_API_KEY);
const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(request: Request) {
    try {
        const { email } = await request.json();

        if (!email) {
            return NextResponse.json({ error: 'Email is required' }, { status: 400 });
        }

        // 1. Generate the Recovery Link from Supabase
        const { data, error } = await supabaseAdmin.auth.admin.generateLink({
            type: 'recovery',
            email: email,
            options: {
                redirectTo: `${new URL(request.url).origin}/api/auth/callback?type=recovery`
            }
        });

        if (error) throw error;

        const recoveryLink = data.properties.action_link;

        // 2. Send the email via Resend
        await resend.emails.send({
            from: 'Bookify <onboarding@resend.dev>',
            to: email,
            subject: 'Reset your Bookify password',
            html: `
                <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 40px; background-color: #ffffff; border: 1px solid #eef0f2; border-radius: 24px;">
                    <div style="margin-bottom: 32px;">
                        <img src="https://ik.imagekit.io/o4knhlrim/Untitled_design__1_-removebg-preview.png?updatedAt=1769375711260" alt="Bookify" style="height: 48px; object-contain: contain;" />
                    </div>
                    <h1 style="font-size: 24px; font-weight: 800; color: #111827; margin-bottom: 16px; letter-spacing: -0.025em;">Reset your password</h1>
                    <p style="font-size: 16px; line-height: 24px; color: #4b5563; margin-bottom: 24px;">
                        We received a request to reset your password. Click the button below to choose a new one.
                    </p>
                    <a href="${recoveryLink}" style="display: inline-block; background-color: #635bff; color: #ffffff; font-weight: 600; font-size: 16px; padding: 14px 32px; border-radius: 12px; text-decoration: none; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);">
                        Reset Password
                    </a>
                    <div style="margin-top: 32px; padding-top: 24px; border-top: 1px solid #eef0f2;">
                        <p style="font-size: 14px; color: #9ca3af;">
                            If you didn't request a password reset, you can safely ignore this email.
                        </p>
                    </div>
                </div>
            `
        });

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error('Recovery Link Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
