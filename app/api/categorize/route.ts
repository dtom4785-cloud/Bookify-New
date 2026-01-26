import { NextResponse } from 'next/server';
import { categorizeTransaction } from '@/lib/gemini';

export async function POST(req: Request) {
    try {
        const { description, amount } = await req.json();

        if (!description) {
            return NextResponse.json({ error: 'Description required' }, { status: 400 });
        }

        const category = await categorizeTransaction(description, amount || 0);

        return NextResponse.json({ category });
    } catch (error) {
        console.error('Categorization API Error:', error);
        return NextResponse.json({
            error: 'Categorization failed',
            category: 'Other' // Fallback
        }, { status: 500 });
    }
}
