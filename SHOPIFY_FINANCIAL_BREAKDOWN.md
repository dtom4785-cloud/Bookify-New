# 🩺 Shopify Profit Autopsy: Feature Report

We have built a dedicated **Financial Breakdown** engine (`/shopify-insights`) designed to give Shopify founders strict clarity on their unit economics.

## 1. Top-Level Reality Snapshot (The Waterfall)
**Status**: ✅ Implemented
*   **What it does**: Visualizes the erosion of Revenue into Net Cash.
*   **Metrics**: Revenue → COGS → Ads → Fees → Shipping → Refunds → VAT → **Net Contribution**.
*   **Why it matters**: Founders often confuse "Revenue" with "Money". This chart forces them to see the cost of doing business.

## 2. Product-Level Profit Autopsy
**Status**: ✅ Implemented
*   **What it does**: A granular table calculating **True Net Profit** per product.
*   **Logic**: `Revenue - COGS - Ad Spend - Fees - Refunds`.
*   **Actionable Labels**:
    *   **Scale**: High margin, healthy volume (e.g., "Eco Tote Bag").
    *   **Kill**: Negative net profit (e.g., "Ceramic Mug" losing money on every sale).
    *   **Optimize**: Mid-range performance.

## 3. Inventory Cash Lock
**Status**: ✅ Implemented
*   **What it does**: Highlights cash trapped in unsold stock.
*   **Visualization**: Stacked categories (Fresh, Healthy, Dead Stock).
*   **Insight**: explicitly warns if cash is tied up in 60+ day old inventory (Dead Stock).

## 4. Ad Efficiency & Real Profit
**Status**: ✅ Implemented
*   **What it does**: Compares "Revenue Generated" vs "Profit Kept" by channel.
*   **Insight Example**: "TikTok generated £4k revenue but lost £350 in profit". This prevents scaling unprofitable channels based on ROAS alone.

## 5. Fees & Leakage
**Status**: ✅ Implemented
*   **What it does**: Itemizes often-ignored costs like Currency Conversion and Transaction Fees.

## 🚀 How to Use
1.  Navigate to **Profit Autopsy** in the sidebar.
2.  Review the **Waterfall** to see your global efficiency.
3.  Check the **Product Autopsy** table to identify "Kill" candidates immediately.
