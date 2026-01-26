import { EnrichedTransaction, ProfitMetrics, TransactionType } from "./finance-types";

/**
 * Core Profitability Engine
 * Deterministic calculation of accurate financial metrics.
 * No AI, just math.
 */
export function calculateProfitMetrics(transactions: EnrichedTransaction[]): ProfitMetrics {
    let grossRevenue = 0;
    let refunds = 0;
    let taxCollected = 0;
    let cogs = 0;
    let adSpend = 0;
    let transactionFees = 0;
    let shippingCosts = 0;
    let operatingExpenses = 0;

    transactions.forEach(tx => {
        const amt = tx.amount;
        const absAmt = Math.abs(amt);

        switch (tx.type) {
            case 'sale':
                if (amt > 0) {
                    grossRevenue += amt;
                    taxCollected += (tx.tax_collected || 0);
                    transactionFees += (tx.fees || 0);
                    cogs += (tx.cogs || 0);
                }
                break;
            case 'refund':
                refunds += absAmt;
                // Reverse tax/fees if applicable logic exists, usually handled in specific refund entry props
                break;
            case 'ad_spend':
                adSpend += absAmt;
                break;
            case 'shipping_label':
                shippingCosts += absAmt;
                break;
            case 'subscription':
            case 'other_expense':
            case 'tax_payment': // Tax payment counts as cash out but not OpEx? Usually OpEx in simple accounting or Liability Reduction
                // For Net Profit (P&L), Tax Payment is usually not an expense (it's balance sheet), but Income Tax is. 
                // We'll treat 'other_expense' and 'subscription' as OpEx.
                if (tx.type !== 'tax_payment') {
                    operatingExpenses += absAmt;
                }
                break;
        }

        // Always capture fees if they exist on any transaction type
        if (tx.type !== 'sale' && tx.fees) {
            transactionFees += tx.fees;
        }
    });

    const netRevenue = grossRevenue - refunds - taxCollected;
    const grossProfit = netRevenue - cogs - shippingCosts;
    const contributionMargin = grossProfit - adSpend - transactionFees;
    const netProfit = contributionMargin - operatingExpenses;

    const safeDiv = (n: number, d: number) => d === 0 ? 0 : (n / d) * 100;

    return {
        grossRevenue,
        netRevenue,
        cogs,
        grossProfit,
        adSpend,
        contributionMargin,
        operatingExpenses,
        netProfit,
        grossMarginPercent: safeDiv(grossProfit, netRevenue),
        contributionMarginPercent: safeDiv(contributionMargin, netRevenue),
        netProfitMarginPercent: safeDiv(netProfit, netRevenue),
        roas: safeDiv(netRevenue, adSpend) / 100 // ROAS is usually a multiplier (e.g. 3.5x), not percent
    };
}

/**
 * Adapter to convert raw Database transactions to Enriched Logic
 * This allows the engine to run on existing data immediately.
 */
export function enrichTransactions(rawTxs: any[]): EnrichedTransaction[] {
    return rawTxs.map(tx => {
        const amount = Number(tx.amount);
        let type: TransactionType = 'other_expense';

        // Heuristic Classification
        const cat = (tx.category || '').toLowerCase();
        const desc = (tx.description || '').toLowerCase();

        if (tx.type === 'income' || cat.includes('sales') || cat.includes('shopify')) {
            type = 'sale';
        } else if (cat.includes('ad') || cat.includes('marketing') || cat.includes('facebook') || cat.includes('google')) {
            type = 'ad_spend';
        } else if (cat.includes('shipping') || cat.includes('delivery')) {
            type = 'shipping_label';
        } else if (cat.includes('subscription') || cat.includes('software')) {
            type = 'subscription';
        } else if (cat.includes('refund') || cat.includes('return')) {
            type = 'refund';
        }

        // Mock Enrichment for MVP (Simulation)
        // In Prod, these columns would exist in DB.
        const isSale = type === 'sale';
        const fees = isSale ? Math.abs(amount) * 0.029 + 0.30 : 0; // Stripe standard
        const tax = isSale ? Math.abs(amount) * 0.0 : 0; // Assuming 0 for simple MVP unless specified
        const estimCogs = isSale ? Math.abs(amount) * 0.3 : 0; // Assume 30% COGS

        return {
            id: tx.id?.toString() || Math.random().toString(),
            date: new Date(tx.date || tx.created_at),
            description: tx.description || 'Unknown',
            amount: amount,
            type,
            category: tx.category || 'General',
            fees,
            tax_collected: tax,
            cogs: estimCogs,
            platform: desc.includes('shopify') ? 'shopify' : 'bank'
        };
    });
}

export function calculateCashFlow(transactions: EnrichedTransaction[], currentBankBalance: number) {
    // Determine obligations
    let taxLiability = 0;

    transactions.forEach(tx => {
        // Simple accumulation of sales tax collected vs paid
        if (tx.type === 'sale') taxLiability += (tx.tax_collected || 0);
        if (tx.type === 'tax_payment') taxLiability -= Math.abs(tx.amount);
    });

    // Heuristics for "Inventory Paid" vs "Inventory Cash Needed" would go here.
    // For MVP, we'll assume a flat buffer recommendation.
    const taxBuffer = taxLiability;
    const availableCash = currentBankBalance - taxBuffer;

    return {
        currentBankBalance,
        taxLiability,
        availableCash,
        isHealthy: availableCash > 0
    };
}
