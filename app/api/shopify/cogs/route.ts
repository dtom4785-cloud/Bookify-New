import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET() {
    try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { data, error } = await supabase
            .from('shopify_cogs_settings')
            .select('*')
            .eq('user_id', session.user.id)
            .single();

        if (error && error.code !== 'PGRST116') {
            throw error;
        }

        return NextResponse.json(data || {
            shipping_percentage: 0,
            duties_percentage: 0,
            packaging_percentage: 0,
            other_fees_percentage: 0,
            apply_automatically: true
        });
    } catch (error) {
        console.error('COGS settings fetch error:', error);
        return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const { shipping_percentage, duties_percentage, packaging_percentage, other_fees_percentage, apply_automatically } = body;

        // Calculate total markup
        const totalMarkup = (shipping_percentage || 0) + (duties_percentage || 0) +
            (packaging_percentage || 0) + (other_fees_percentage || 0);

        const { data, error } = await supabase
            .from('shopify_cogs_settings')
            .upsert({
                user_id: session.user.id,
                shipping_percentage,
                duties_percentage,
                packaging_percentage,
                other_fees_percentage,
                apply_automatically,
                updated_at: new Date().toISOString()
            })
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ ...data, totalMarkup });
    } catch (error) {
        console.error('COGS settings update error:', error);
        return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 });
    }
}
