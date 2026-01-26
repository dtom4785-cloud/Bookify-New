import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(req: Request) {
    try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const { date_from, date_to, include_fees, include_shipping, group_by_category } = body;

        // Fetch transactions for the date range
        const { data: transactions, error } = await supabase
            .from('transactions')
            .select('*')
            .eq('user_id', session.user.id)
            .gte('date', date_from)
            .lte('date', date_to)
            .order('date', { ascending: true });

        if (error) throw error;

        // Generate QuickBooks IIF format
        const iifContent = generateQuickBooksIIF(transactions, {
            include_fees,
            include_shipping,
            group_by_category
        });

        // Log export
        await supabase.from('accounting_exports').insert({
            user_id: session.user.id,
            export_type: 'quickbooks',
            date_from,
            date_to,
            transaction_count: transactions.length,
            include_fees,
            include_shipping,
            group_by_category,
            file_name: `bookify_quickbooks_${date_from}_${date_to}.iif`
        });

        return new NextResponse(iifContent, {
            headers: {
                'Content-Type': 'text/plain',
                'Content-Disposition': `attachment; filename="bookify_quickbooks_${date_from}_${date_to}.iif"`
            }
        });
    } catch (error) {
        console.error('QuickBooks export error:', error);
        return NextResponse.json({ error: 'Failed to generate export' }, { status: 500 });
    }
}

function generateQuickBooksIIF(transactions: any[], options: any) {
    let iif = '!TRNS\tTRNSID\tTRNSTYPE\tDATE\tACCNT\tNAME\tCLASS\tAMOUNT\tDOCNUM\tMEMO\n';
    iif += '!SPL\tSPLID\tTRNSTYPE\tDATE\tACCNT\tNAME\tCLASS\tAMOUNT\tDOCNUM\tMEMO\n';
    iif += '!ENDTRNS\n';

    transactions.forEach((txn, index) => {
        const trnsId = `BOOKIFY-${index + 1}`;
        const type = txn.type === 'income' ? 'INVOICE' : 'BILL';
        const date = new Date(txn.date).toLocaleDateString('en-US');
        const amount = txn.type === 'income' ? txn.amount : -Math.abs(txn.amount);

        // Main transaction line
        iif += `TRNS\t${trnsId}\t${type}\t${date}\tAccounts Receivable\t${txn.description}\t${txn.category}\t${amount}\t\t${txn.description}\n`;

        // Split line (offsetting account)
        const offsetAccount = txn.type === 'income' ? 'Sales' : txn.category || 'Expenses';
        iif += `SPL\t${trnsId}\t${type}\t${date}\t${offsetAccount}\t${txn.description}\t${txn.category}\t${-amount}\t\t${txn.description}\n`;

        iif += 'ENDTRNS\n';
    });

    return iif;
}
