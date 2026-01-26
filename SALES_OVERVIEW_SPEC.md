# 🎨 Sales Overview Redesign Specification

**Version**: 1.0
**Theme**: "Revenue Critical & Authoritative"
**Philosophy**: "Money owed is urgent. Money earned is confident."

---

## 1. Hierarchy & Layout Strategy

The page currently treats all metrics equally. The redesign shifts this:

1.  **Primary Action**: "New Invoice" (Solid Black Call-to-Action).
2.  **Urgency Tier (Top)**: "Overdue" and "Awaiting Payment" are the most critical stats. They get visual priority.
3.  **Context Tier (Middle)**: Revenue trends and Customer breakdown.
4.  **Detail Tier (Bottom)**: Transaction list.

## 2. Component Specifications

### A. Status Cards (The "Pulse" of Cashflow)
*   **Overdue**:
    *   Background: `bg-white` (Light) with `border-l-4 border-rose-500`.
    *   Text: `text-rose-600` for value.
    *   Label: "Action Required" badge alongside the standard label.
*   **Awaiting Payment**:
    *   Background: `bg-white` with `border-l-4 border-amber-500`.
    *   Text: `text-amber-600` for value.
*   **Safe States (Draft/Awaiting Approval)**:
    *   Visual weight reduced. Gray/Neutral text.

### B. Money Coming In Chart
*   **Style**: Vertical Bar Chart.
*   **Color**: `bg-zinc-900` (Income) for authority.
*   **Empty State**:
    *   Illustration: Simple line-art wallet or graph.
    *   Text: "No recent income activity."
    *   Action: "Create your first invoice to track revenue."

### C. Customers Owing List
*   **Style**: "Leaderboard" style list.
*   **Visuals**: Small progress bar behind the value or below it.
*   **Empty State**:
    *   Text: "Everyone is paid up!"
    *   Subtext: "Great job collecting payments."

### D. Recent Invoices Table
*   **Headers**: Uppercase, small, tracking-wide (`text-[11px]`).
*   **Status Badges**:
    *   Paid: `bg-emerald-50 text-emerald-700`
    *   Overdue: `bg-rose-50 text-rose-700 font-medium`
    *   Pending: `bg-amber-50 text-amber-700`

## 3. Typography & Color System

*   **Font**: `Inter`.
*   **Numbers**: `tabular-nums tracking-tight font-semibold`.
*   **Currency**: `font-medium text-foreground`.
*   **Labels**: `text-muted-foreground text-xs uppercase tracking-wider`.

## 4. Interaction Design

*   **Hover**: Subtle lift (`translate-y-[-1px]`) on interactive cards.
*   **Click**: Entire card surface is clickable (if applicable).
*   **Buttons**:
    *   Primary: Black/White solid.
    *   Secondary: Outline with subtle shadow.

## 5. Empty State Strategy

Instead of "None", use:
*   "All caught up"
*   "$0.00 Outstanding"
*   Connect the empty state to the "New Invoice" action.

---
**Implementation Note**:
This design relies on standard Tailwind classes. No custom CSS modules required.
