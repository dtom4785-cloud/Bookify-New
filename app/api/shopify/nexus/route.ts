import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// Common US states with economic nexus thresholds
const DEFAULT_NEXUS_STATES = [
    { code: 'CA', name: 'California', threshold: 500000 },
    { code: 'TX', name: 'Texas', threshold: 500000 },
    { code: 'FL', name: 'Florida', threshold: 100000 },
    { code: 'NY', name: 'New York', threshold: 500000 },
    { code: 'IL', name: 'Illinois', threshold: 100000 },
    { code: 'PA', name: 'Pennsylvania', threshold: 100000 },
    { code: 'OH', name: 'Ohio', threshold: 100000 },
    { code: 'GA', name: 'Georgia', threshold: 100000 },
    { code: 'NC', name: 'North Carolina', threshold: 100000 },
    { code: 'MI', name: 'Michigan', threshold: 100000 }
];

export async function GET() {
    try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { data, error } = await supabase
            .from('tax_nexus_states')
            .select('*')
            .eq('user_id', session.user.id)
            .eq('is_active', true)
            .order('current_sales', { ascending: false });

        if (error) throw error;

        // Calculate percentage and alert status for each state
        const statesWithMetrics = (data || []).map(state => ({
            ...state,
            percentage: Math.round((state.current_sales / state.threshold_amount) * 100),
            isNearThreshold: (state.current_sales / state.threshold_amount) * 100 >= state.alert_threshold_percentage
        }));

        return NextResponse.json({
            states: statesWithMetrics,
            availableStates: DEFAULT_NEXUS_STATES
        });
    } catch (error) {
        console.error('Nexus states fetch error:', error);
        return NextResponse.json({ error: 'Failed to fetch nexus states' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const { state_code, state_name, threshold_amount, alert_threshold_percentage } = body;

        const { data, error } = await supabase
            .from('tax_nexus_states')
            .upsert({
                user_id: session.user.id,
                state_code,
                state_name,
                threshold_amount,
                alert_threshold_percentage: alert_threshold_percentage || 80,
                is_active: true,
                last_updated: new Date().toISOString()
            })
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json(data);
    } catch (error) {
        console.error('Nexus state add error:', error);
        return NextResponse.json({ error: 'Failed to add nexus state' }, { status: 500 });
    }
}

export async function DELETE(req: Request) {
    try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const stateId = searchParams.get('id');

        if (!stateId) {
            return NextResponse.json({ error: 'State ID required' }, { status: 400 });
        }

        const { error } = await supabase
            .from('tax_nexus_states')
            .delete()
            .eq('id', stateId)
            .eq('user_id', session.user.id);

        if (error) throw error;

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Nexus state delete error:', error);
        return NextResponse.json({ error: 'Failed to delete nexus state' }, { status: 500 });
    }
}
