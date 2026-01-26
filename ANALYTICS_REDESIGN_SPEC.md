# 📊 Deep Analytics Redesign Specification

**Theme**: "Analytical & Authoritative"
**Philosophy**: "Data should answer questions, not just show numbers."

---

## 1. Hierarchy & Layout Strategy

The page is restructured to emphasize **Profitability** as the north star metric.

1.  **Primary Metric**: Net Profit. It should be the largest or most distinct visual element.
2.  **Trend Context**: Revenue vs Expenses chart is the primary narrative tool.
3.  **Insights**: "What does this mean?" textual analysis.
4.  **Breakdown**: Categorical distribution (Pie/List).
5.  **Accounts**: Current liquidity (Savings).

## 2. Component Specifications

### A. KPI Cards
*   **Net Profit (Hero)**:
    *   Background: `bg-white dark:bg-zinc-900 border`
    *   Typography: Large Hero Text (`text-3xl`).
    *   Margin Badge: Pill-shaped, visually distinct.
*   **Revenue / Expenses**:
    *   Background: `bg-zinc-50 dark:bg-zinc-900/50`.
    *   Typography: Standard metric size (`text-2xl`).
    *   Visual separation: Minimalist icons.

### B. Analytical Charts (Area/Line)
*   **Style**: Gradient fill Area Charts.
*   **Color**:
    *   Revenue: `emerald-500` (Growth)
    *   Expenses: `rose-500` (Cost)
*   **Interaction**: Hover-to-reveal details. Custom tooltip with "Net" value.
*   **Empty State**: "Not enough data to generate trendline."

### C. Insights Panel
*   **Style**: "AI-generated report" feel.
*   **Typography**: Serif font for insights? Or clean Sans. Let's stick to `Inter` but structured like a report.
*   **Icons**: Purple/Indigo accents for "Intelligence".

### D. Expense Distribution (Pie)
*   **Style**: Donut chart with thin stroke.
*   **Legend**: Clean, tabular layout adjacent to the chart.

### E. Savings Accounts
*   **Style**: Abstract credit card or bank card visuals.
*   **Empty State**:
    *   Visual: Ghost card.
    *   Text: "Link your accounts to see cash position."

## 3. Typography & Color System

*   **Font**: `Inter`.
*   **Numbers**: `tabular-nums tracking-tight font-semibold`.
*   **Negative Values**: `text-rose-600`.
*   **Positive Values**: `text-emerald-600` (Avoid generic green).

## 4. Interaction Design

*   **Time Controls**: segmented control style (tabs).
*   **View Mode**: Toggle between "Bookify" and "Shopify" clearly.

---
**Implementation Note**:
We will retain all logical connections (Gemini AI, Supabase data).
