export type CurrencyCode = 'USD' | 'GBP' | 'EUR';

export interface Money {
    amount: number;
    currency: CurrencyCode;
}

export type TransactionType = 'sale' | 'refund' | 'ad_spend' | 'shipping_label' | 'subscription' | 'tax_payment' | 'payout' | 'other_expense';

export interface EnrichedTransaction {
    id: string;
    date: Date;
    description: string;
    amount: number; // Positive for inflow, negative for outflow
    type: TransactionType;
    category: string;

    // Detailed Breakdown
    platform?: 'shopify' | 'stripe' | 'paypal' | 'meta' | 'google' | 'bank';
    fees?: number; // Processing fees (always positive value representing cost)
    tax_collected?: number; // VAT/GST included in amount
    shipping_cost?: number; // Cost of goods fulfillment
    cogs?: number; // Cost of Goods Sold

    // Metadata
    order_id?: string;
    product_ids?: string[];
    is_reconciled?: boolean;
}

export interface ProfitMetrics {
    grossRevenue: number;         // Total Sales (incl. tax)
    netRevenue: number;           // Sales - Refunds - Tax Collected
    cogs: number;                 // Cost of goods
    grossProfit: number;          // Net Revenue - COGS

    adSpend: number;              // Total Marketing Spend
    contributionMargin: number;   // Gross Profit - Ad Spend - Transaction Fees

    operatingExpenses: number;    // Subscriptions, Rent, Payroll
    netProfit: number;            // Contribution Margin - OpEx

    // Ratios
    grossMarginPercent: number;
    contributionMarginPercent: number;
    netProfitMarginPercent: number;
    roas: number;                 // Net Revenue / Ad Spend
}

export interface CashFlowMetrics {
    startBalance: number;
    cashIn: number;
    cashOut: number;
    netCashFlow: number;
    endBalance: number;

    // Advanced
    pendingPayouts: number;       // Cash stuck in Stripe/Shopify
    taxLiability: number;         // VAT/GST Collected but not paid
    availableCash: number;        // End Balance - Tax Liability
}
