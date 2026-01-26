# Shopify Integration - Design Specification

## 1. High-Level Concept

The redesigned **Shopify Integration** dashboard shifts Bookify from a "settings page" to a **"Financial Mission Control"**. The current design feels like a static configuration screen. The new design conveys **active intelligence**.

The core concept is **"Passive Confidence"**. When a merchant lands here, they shouldn't just see fields; they should see that the system is *alive*, monitoring their store, and protecting their profitability. We achieve this through a layout that mimics high-end infrastructure tools (like Vercel or Stripe): precise typography, status lights that pulse subtly, and a strict health-first hierarchy.

The user will scan the page in this order:
1.  **"System Health" Strip**: A unified status bar confirming everything is connected and running.
2.  **"Automation Engine"**: Confirmation that the AI is doing the work (accounting, reconciling).
3.  **"Risk Radar"**: A quick check on tax nexus exposure.

## 2. Page Layout Description

Target Width: **1200px (Centered)** on a light gray background (`bg-gray-50`).

### Structure
The page uses a **12-column grid** layout.

*   **Header (Row 1)**: Simple, clean page title and navigation.
*   **Health Overview (Row 2)**: A full-width (12-col) status strip. High visibility, low vertical height.
*   **Main Content (Row 3)**: Split into two distinct zones:
    *   **The Engine Room (Left - 8 Cols)**: Contains "Integration & Sync" and "AI Accountant/Payouts". This is the "Productivity" zone.
    *   **The Risk & Cost Center (Right - 4 Cols)**: Contains "Landed COGS" and "Nexus Monitoring". This is the "Analysis" zone.

This asymmetrical split emphasizes that *automation* is the primary value, while *monitoring* is the secondary (but critical) context.

## 3. Detailed Spec per Block

### A. Health Overview Zone (The "Pulse")
*   **Visual**: A sleek, white horizontal bar `h-16` with vertical dividers. Sticky or top-anchored.
*   **Items (Left to Right)**:
    1.  **Connection**: Green Dot (`bg-emerald-500`) + "Shopify Connected" (Label).
    2.  **Last Sync**: Clock Icon + "14 mins ago" (Value).
    3.  **AI Status**: Sparkles Icon + "Auto-Pilot Active" (Value).
    4.  **Alerts**: Bell Icon + "0 Issues" (Neutral) or "1 Critical" (Red).

### B. Integration & Sync (Primary Control)
*   **Card Style**: "Control Panel" aesthetic. Slightly elevated shadow.
*   **Header**: "Store Connection".
*   **Main Content**:
    *   **Store**: `bookify-67.myshopify.com` displayed in `font-mono` (opacity 70) for technical clarity.
    *   **Account ID**: Small label below URL.
*   **Actions**:
    *   **Primary Button**: "Sync Now" (Solid Brand Color).
    *   **Secondary Action**: "Manage Permissions" or "Open Shopify Admin" (Link/Ghost button).
*   **States**:
    *   *Default*: Green status indicator, "Sync Now" enabled.
    *   *Syncing*: "Syncing..." label with a subtle spinner, button disabled.
    *   *Error*: Red status border, "Reconnect Store" button appears.

### C. AI Accountant & Payouts (The Workhorse)
*   **Visual**: A split card or two stacked cards visually joined.
*   **Part 1: AI Accountant**:
    *   **Status**: Toggle switch (Active/Paused).
    *   **Description**: "Automatically categorizing transactions and calculating COGS."
*   **Part 2: Payout Reconciliation** (The "Magic" moment):
    *   **Bank**: Icon (Bank) + "Chase Business (...4029)".
    *   **Metric**: **"99.8%"** (Large, Emerald Green, Bold) Match Rate.
    *   **Details**: "All payouts matched" (Success text).
    *   **Action**: "View Payout History" (Chevron link).

### D. Landed COGS (Cost Intelligence)
*   **Location**: Sidebar (Right Column).
*   **Header**: "Landed Costs".
*   **KPI**: "9.0% Est. Markup" (Large number, neutral color unless low).
*   **Table Content**:
    *   Simple rows: Label (Left) - Value (Right, Monospace).
    *   *Shipping*: `5.0%`
    *   *Duties*: `2.5%` (etc.)
*   **Footer**: "Edit Assumptions" (Text Link).

### E. Nexus Monitoring (Risk Radar)
*   **Location**: Sidebar (Below COGS).
*   **Header**: "Sales Tax Nexus".
*   **Visual**: Progress bars are the hero here.
*   **List Item**:
    *   State Name (e.g., "California").
    *   Progress Bar: Thin, modern track.
    *   Percentage: `90%` (Text aligned right).
*   **Styling**:
    *   <70%: Gray/Green bar.
    *   70-90%: Amber bar.
    *   >90%: Red bar + Warning Icon.
*   **Primary Alert**: "Approaching threshold in California ($450k / $500k)".

## 4. Design System

### Colors
**Palette**: "Financial Clarity"
*   **Brand Primary**: `Indigo-600` (`#4F46E5`) - Use for Primary Buttons/Links.
*   **Canvas**: `Gray-50` (`#F9FAFB`) - Page Background.
*   **Card Surface**: `White` (`#FFFFFF`) - Pure white.
*   **Text Primary**: `Gray-900` (`#111827`) - Headings, Values.
*   **Text Secondary**: `Gray-500` (`#6B7280`) - Labels, Helpers.
*   **Border**: `Gray-200` (`#E5E7EB`) - Subtle definition.

**Status Colors**:
*   **Success**: `Emerald-600` (`#059669`) - Healthy, Matched.
*   **Warning**: `Amber-500` (`#F59E0B`) - Nexus Warning, Paused.
*   **Critical**: `Rose-600` (`#E11D48`) - Disconnected, Over Threshold.

### Typography
**Font**: Inter.
*   **Page Title**: 24px / SemiBold / Tracking-tight.
*   **Section Header**: 18px / Medium / Gray-900.
*   **KP Numbers**: 24px / Bold / Tracking-tight (e.g., "99.8%").
*   **Body**: 14px / Regular / Gray-500.
*   **Monospace**: 12px / Medium / Gray-600 (For amounts, dates, IDs).

### Components
*   **Card**: `rounded-xl border border-gray-200 shadow-sm bg-white`.
*   **Primary Button**: `h-10 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-all`.
*   **Progress Bar**: `h-2 rounded-full bg-gray-100` (Track) w/ colored fill.
