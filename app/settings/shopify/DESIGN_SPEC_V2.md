# Shopify Integration: Financial Mission Control - Design Spec V2

## 1. High-Level Concept
This redesign elevates the page from a settings screen to a **Financial Command Center**. It separates "Structural/Operational" data (Connection, AI Status, Risk) from "Performance" data (Sales, Fees, Profit) into distinct, logical zones.
Users can scan the Top Left to confirm "Systems are Go" (Sync healthy, AI active), then immediately look Right to see "How money is moving" (KPIs). The bottom row allows for deep dives into trends and cost structures.
The aesthetic is "Stripe/Brex Ops": High information density, unified typography, minimal chrome, and reliance on subtle semantic markers (Green/Amber dots) rather than loud banners.

## 2. Page Layout Description
**Grid**: 12-column Grid. Max-width 1440px. 24px Gaps.
**Structure**:
*   **Header (Shell)**: Title, Subtitle, and a Condensed Status Pill (Right aligned).
*   **Row 1 (Top)**:
    *   **Col 1 (4/12)**: *Operational Health* (Connection, Sync, AI, Store Info).
    *   **Col 2 (8/12)**: *Financial Performance* (Date Range Filter, High-level KPIs).
*   **Row 2 (Bottom)**:
    *   **Col 1 (8/12)**: *Deep Dive Trends* (Sales Chart, Financial Breakdown Table).
    *   **Col 2 (4/12)**: *Risk & Cost Intel* (Nexus, Landed Costs, Channel Estimates).

## 3. Detailed Specs

### A. Connection & Automation Panel (Left, Top)
*   **Card Style**: Single unified card.
*   **Header**: Large Shopify Logo (img), Store Name (H3), Domain (secondary).
*   **Status Block**:
    *   "Status: Connected" (Green Dot).
    *   "Last Sync: 2m ago" (Grey Text).
    *   **Primary Action**: "Sync Now" (Button, Indigo).
*   **AI Accountant Section**:
    *   Separator Line.
    *   Row: Sparkles Icon | "AI Accountant" Label | Toggle Switch.
    *   Description: "Auto-calculating COGS and reconciling payouts." (Caption).
*   **Health Stats**:
    *   Grid of 2: "Orders Processed" (Bold), "Fees Tracked" (Bold).

### B. Financial Snapshot Panel (Right, Top)
*   **Header**: "Performance" Label (Left) | "Last 30 Days" Dropdown (Right).
*   **KPI Grid** (4 Columns):
    1.  **Gross Sales**: £Value. (+12% Green).
    2.  **Orders**: Count. (Flat Grey).
    3.  **Total Fees**: £Value. (Red text for outflow?). No, keep neutral with label.
    4.  **Real Profit**: £Value. (Bold, maybe Emerald tint).
*   **Visuals**: Large Numbers (32px), Micro-sparklines (optional) or just change metrics.

### C. Time-Series & Breakdown (Left, Bottom)
*   **Chart Container**:
    *   Title: "Sales Volume".
    *   Chart: AreaChart (Gradient Fill, Indigo). Tooltip with Gross/Net/Fees.
    *   Empty State: "Sync to see data".
*   **Breakdown Table** (Below Chart):
    *   Rows: Gross Sales, Dis., Returns, Net Sales, Shipping, Fees, **Real Profit**.
    *   Styling: Dense, numeric right-aligned. "Real Profit" row has subtle background highlight.
    *   Zero State: "No data" placeholder if all 0.

### D. Risk & Cost Intelligence (Right, Bottom)
*   **Nexus Risks Card**:
    *   List of States (CA, NY).
    *   Progress Bars (Green < 70%, Amber > 70%, Red > 100%).
    *   Summary: "1 Alert" (Badge).
*   **Landed Costs Card**:
    *   Donut or Bar: Markup %.
    *   List: Shipping %, Duties %.
    *   Badge: "AI Estimated".
*   **Channel Sales**:
    *   Simple Bar list: "Online Store", "POS".

## 4. Design System

### Colors
*   **Background**: `#F4F4F5` (Zinc 100).
*   **Surface**: `#FFFFFF`.
*   **Primary Brand**: `#6366f1` (Indigo 500).
*   **Success**: `#10b981` (Emerald 500).
*   **Warning**: `#f59e0b` (Amber 500).
*   **Metric Text**: `#18181b` (Zinc 900).
*   **Label Text**: `#71717a` (Zinc 500).

### Typography (Inter)
*   **H1**: 24px Semibold.
*   **KPI**: 32px Bold Tracking-tight.
*   **Card Title**: 16px Semibold.
*   **Body**: 14px Regular.

### Components
*   **Cards**: `rounded-xl border border-zinc-200 shadow-sm bg-white p-6`.
*   **Buttons**: `rounded-lg px-4 py-2 font-medium transition-all active:scale-95`.
*   **Badges**: `rounded-full px-2.5 py-0.5 text-xs font-semibold`.

## 5. States & Interactions
*   **Pre-Sync**: All KPIs show "---" or "No Data". Connection Card shows "Run First Sync" pulsating button.
*   **Stale**: Connection status turns Amber. "Sync Now" highlights.
*   **Error**: Red status. "Reconnect" button appears.
*   **Loading**: Skeleton loaders on KPIs and Chart. Sync button shows spinner.
