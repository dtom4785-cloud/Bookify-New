export interface Transaction {
    id: number;
    date: string;
    desc: string;
    category: string;
    amount: number;
    status: 'completed' | 'pending' | 'failed';
}

export interface KPICard {
    label: string;
    value: string;
    change: string;
    trend: 'up' | 'down';
}

export interface TaxSummary {
    period: string;
    grossRevenue: number;
    expenses: number;
    taxableIncome: number;
    estimatedTax: number;
}
