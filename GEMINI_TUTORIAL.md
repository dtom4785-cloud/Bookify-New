# How to Integrate Google Gemini into Your App

This tutorial explains how to add Google Gemini AI to `Bookify` for automated tracking, spending calculations, and categorization.

## Prerequisites
1.  **Google Cloud Project**: enabled with Vertex AI or Gemini API access.
2.  **API Key**: Obtain a Gemini API Key from [Google AI Studio](https://aistudio.google.com/).

## Step 1: Install Dependencies
You need the Google Generative AI SDK.

```bash
npm install @google/generative-ai
```

## Step 2: Configure Environment Variables
Add your API key to `.env.local`:

```env
GEMINI_API_KEY=your_api_key_here
```

## Step 3: Create a Utility Service
Create `lib/gemini.ts` to handle AI requests.

```typescript
// lib/gemini.ts
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function categorizeTransaction(description: string, amount: number) {
  const model = genAI.getGenerativeModel({ model: "gemini-pro" });

  const prompt = `
    Analyze this transaction:
    Description: "${description}"
    Amount: $${amount}

    Categorize it into one of the following: [Food, Transport, Utilities, Entertainment, Health, Shopping, Salary, Investment].
    Return ONLY the category name.
  `;

  const result = await model.generateContent(prompt);
  const response = await result.response;
  const text = response.text();
  return text.trim();
}

export async function analyzeSpending(transactions: any[]) {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    const prompt = `
        Analyze these transactions and provide spending insights, potential savings, and a mood analysis (e.g. "Impulsive", "Frugal").
        Data: ${JSON.stringify(transactions.slice(0, 20))}
        
        Return JSON format: { "insights": [], "savings_tips": [], "mood": "" }
    `;
    
    // ... handle response
}
```

## Step 4: Create an API Route
Create `app/api/categorize/route.ts` to be called from the frontend.

```typescript
// app/api/categorize/route.ts
import { NextResponse } from 'next/server';
import { categorizeTransaction } from '@/lib/gemini';

export async function POST(req: Request) {
    const body = await req.json();
    const { description, amount } = body;

    try {
        const category = await categorizeTransaction(description, amount);
        return NextResponse.json({ category });
    } catch (error) {
        return NextResponse.json({ error: 'AI processing failed' }, { status: 500 });
    }
}
```

## Step 5: Connect Frontend
In `app/purchases/page.tsx`, update the `handleAutoCategorize` function to call this API.

```typescript
    const handleAutoCategorize = async () => {
        setShowAutoCatPopup(true);
        // Fetch all uncategorized transactions
        // Loop through them or send batch to API
        // Update database with new categories
        
        // Example for single test:
        // const res = await fetch('/api/categorize', { method: 'POST', body: JSON.stringify({ description: 'Uber', amount: 25 }) });
        // const data = await res.json();
    };
```

## Advanced: Automated Expense Tracking
To fully automate tracking:
1.  **Bank Sync**: You need a provider like Plaid or Teller to fetch real bank data.
2.  **Webhook**: When a new transaction arrives via Webhook, trigger the Gemini function server-side.
3.  **Database**: Store the AI-categorized result in Supabase.

This setup allows `Bookify` to automatically label every new expense without user intervention!
