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

        // Generate Xero CSV format
        const csvContent = generateXeroCSV(transactions, {
            include_fees,
            include_shipping,
            group_by_category
        });

        // Log export
        await supabase.from('accounting_exports').insert({
            user_id: session.user.id,
            export_type: 'xero',
            date_from,
            date_to,
            transaction_count: transactions.length,
            include_fees,
            include_shipping,
            group_by_category,
            file_name: `bookify_xero_${date_from}_${date_to}.csv`
        });

        return new NextResponse(csvContent, {
            headers: {
                'Content-Type': 'text/csv',
                'Content-Disposition': `attachment; filename="bookify_xero_${date_from}_${date_to}.csv"`
            }
        });
    } catch (error) {
        console.error('Xero export error:', error);
        return NextResponse.json({ error: 'Failed to generate export' }, { status: 500 });
    }
}

function generateXeroCSV(transactions: any[], options: any) {
    // Xero CSV format headers
    let csv = '*ContactName,EmailAddress,POAddressLine1,POAddressLine2,POAddressLine3,POAddressLine4,POCity,PORegion,POPostalCode,POCountry,*InvoiceNumber,Reference,*InvoiceDate,*DueDate,Total,TaxTotal,*InvoiceAmountPaid,*InvoiceAmountDue,InventoryItemCode,*Description,*Quantity,*UnitAmount,Discount,*AccountCode,*TaxType,TaxAmount,TrackingName1,TrackingOption1,TrackingName2,TrackingOption2,Currency,BrandingTheme\n';

    transactions.forEach((txn, index) => {
        const invoiceNumber = `BOOKIFY-${index + 1}`;
        const date = new Date(txn.date).toISOString().split('T')[0];
        const amount = Math.abs(txn.amount);
        const accountCode = txn.type === 'income' ? '200' : '400'; // Sales or Expenses

        csv += `${txn.description},,,,,,,,,`;
        csv += `${invoiceNumber},${txn.category},${date},${date},`;
        csv += `${amount},0,${amount},0,`;
        csv += `,${txn.description},1,${amount},0,`;
        csv += `${accountCode},Tax Exempt,0,`;
        csv += `Category,${txn.category},,,,\n`;
    });

    return csv;
}
