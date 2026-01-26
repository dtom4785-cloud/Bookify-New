import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
    console.log('[DELETE API] Request received');
    try {
        const body = await request.json();
        const { ids } = body;
        console.log('[DELETE API] IDs to delete:', ids);

        if (!ids || !Array.isArray(ids) || ids.length === 0) {
            console.log('[DELETE API] Invalid IDs');
            return NextResponse.json(
                { error: 'Invalid request: ids array is required' },
                { status: 400 }
            );
        }

        // Get auth token from request headers
        const authHeader = request.headers.get('authorization');

        if (!authHeader) {
            console.log('[DELETE API] No auth header');
            return NextResponse.json(
                { error: 'Unauthorized - No auth token' },
                { status: 401 }
            );
        }

        console.log('[DELETE API] Creating Supabase client');
        // Create Supabase client with user's token
        const supabase = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
            {
                global: {
                    headers: {
                        Authorization: authHeader
                    }
                }
            }
        );

        // Verify user is authenticated
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            console.error('[DELETE API] Auth error:', authError);
            return NextResponse.json(
                { error: 'Unauthorized - Invalid token' },
                { status: 401 }
            );
        }
        console.log('[DELETE API] User authenticated:', user.id);

        // DIAGNOSTIC STEP: Check if the item exists and who owns it (visible to this user)
        const { data: existingItems, error: fetchError } = await supabase
            .from('transactions')
            .select('*')
            .in('id', ids);

        console.log('[DELETE API] Fetch check result:', {
            found: existingItems?.length,
            error: fetchError?.message,
            owner_id_of_first: existingItems?.[0]?.user_id,
            requesting_user: user.id
        });

        if (fetchError) {
            return NextResponse.json({ error: `Fetch check failed: ${fetchError.message}` }, { status: 500 });
        }

        if (!existingItems || existingItems.length === 0) {
            return NextResponse.json({ error: 'Item not found (or access denied by RLS)' }, { status: 404 });
        }

        // Verify ownership explicitly in code just in case RLS allows read but we want to be sure
        const nonOwned = existingItems.filter(item => item.user_id !== user.id);
        if (nonOwned.length > 0) {
            console.error('[DELETE API] Ownership mismatch:', { item_user: nonOwned[0].user_id, auth_user: user.id });
            return NextResponse.json({ error: 'Ownership mismatch - you do not own this item' }, { status: 403 });
        }

        // Attempt Delete
        const { error: deleteError, count } = await supabase
            .from('transactions')
            .delete({ count: 'exact' })
            .in('id', ids)
            .eq('user_id', user.id);

        if (deleteError) {
            console.error('[DELETE API] DB Delete error:', deleteError);
            // Check for policy violation specifically
            if (deleteError.code === '42501') {
                return NextResponse.json({ error: 'Permission denied: Database Policy (RLS) prevents deletion.' }, { status: 403 });
            }
            return NextResponse.json(
                { error: deleteError.message, details: deleteError },
                { status: 500 }
            );
        }

        console.log('[DELETE API] Delete success, count:', count);

        if (count === 0) {
            return NextResponse.json(
                { error: 'Deletion failed. The database reported 0 items deleted. This usually means a Row Level Security (RLS) policy blocks DELETE operations.' },
                { status: 403 }
            );
        }

        return NextResponse.json({
            success: true,
            message: `Successfully deleted ${ids.length} transaction(s)`,
            count
        });

    } catch (error: any) {
        console.error('[DELETE API] Exception:', error);
        return NextResponse.json(
            { error: 'Internal server error', details: error.message },
            { status: 500 }
        );
    }
}
