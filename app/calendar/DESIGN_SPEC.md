# Calendar Page Redesign Specification

## 1. High-Level Concept
This redesign transforms the calendar from a generic date-picker into a **Financial Control Center**. It answers the critical operator question: *"How is my cash flow looking this month?"*. 

The interface combines a traditional **Month Grid** (for macro-level cash flow visualization) with a dedicated **Agenda Sidebar** (for actionable task management). This dual-view allows users to spot cash crunches (e.g., negative net cash days) instantly while providing a focused list for daily operations (paying bills, verifying payouts). The aesthetic leans heavily into **"Financial Clarity"**: precise lines, muted backgrounds, and semantic colors that distinguish Inflow (Green) from Outflow (Red/Neutral), moving away from generic calendar styles.

## 2. Page Layout Description
**Layout Structure**: Two-Column Asymmetric Layout (Responsive).
*   **Main Column (Flex-1)**: The Month Grid. Occupies ~70% of widths on desktop. Focuses on visualization and high-level trends.
*   **Sidebar Column (w-80 or w-96)**: The Agenda/Detail Panel. Occupies ~30%. Focuses on lists, specific details, and actions.
*   **Header**: Full width spanning both columns. Contains global timeline controls.

The relationship is interactive: Clicking a **Day Cell** in the Main Column instantly updates the **Sidebar** to show that specific day's transactional details.

## 3. Detailed Spec per Area

### A. Header & Controls
*   **Left**:
    *   Title: "Calendar" (H1, 24px SemiBold).
    *   Subtitle: "Financial Schedule & Cashflow" (Body, 14px Text-Zinc-500).
*   **Center/Right**:
    *   **View Switcher**: Segmented Control `[Month | Week]`.
    *   **Date Navigation**:
        *   `< ChevronLeft` | `January 2026` | `ChevronRight >`
        *   "Today" Button (Ghost variant).
    *   **Primary Action**: "Add Schedule" Button (Primary Brand Color, + Icon).

### B. Calendar Grid (Main Column)
*   **Grid Structure**: 7 Columns (Mon-Sun). 5-6 Rows.
*   **Cell Design**:
    *   **Header**: Day Number (Top Left, 14px Medium).
    *   **Net Cash Indicator**: Top Right. Small Pill.
        *   Positive: `+$4.2k` (Green/Emerald text).
        *   Negative: `-$1.2k` (Red/Rose text).
        *   Neutral/Zero: Hidden.
    *   **Event Stack**: Vertical stack of chips. Max 3 visible, then "+2 more".
    *   **Box Style**: White background. Border `border-zinc-200`.
    *   **States**:
        *   *Today*: Blue indicator line at top of cell or blue circle around number.
        *   *Selected*: Cell background becomes `bg-indigo-50/50`, border `border-indigo-500`.
        *   *Previous Month*: Grayscale/Opacity 50%.

### C. Right Panel (Sidebar)
*   **Default State (No date selected)**: "Upcoming Overview".
    *   **Section 1: Overdue** (Conditional). Red tint background card. list of overdue items.
    *   **Section 2: Next 7 Days**. Chronological list of events.
*   **Selected Day State**:
    *   **Header**: Selected Date (e.g., "Mon, Jan 24").
    *   **Net Daily Total**: Large metric `+$3,240.00` (Inflow - Outflow).
    *   **Event List**: vertical list cards.
        *   **Payout Card**: Green border-left. Shopify Icon. Title "Shopify Payout". Amount "+$4,000". Status "Pending".
        *   **Bill Card**: Red border-left. Vendor Name. Amount "-$760". Status "Scheduled".
        *   **Task Card**: Blue/Gray border-left. Checkbox for completion. Title "Monthly Close".
    *   **Empty State**: "No events scheduled". CTA "Add Event".

### D. New Event Entry Points
1.  **Header Button**: Global "Add Schedule".
2.  **Date Cell Hover**: "+" icon appears in cell corner.
3.  **Sidebar Empty State**: large button.

## 4. Design System

### Color Palette
*   **Neutrals**:
    *   Bg Page: `#F8FAFC` (Slate 50) - slight cool tint.
    *   Bg Surface: `#FFFFFF`.
    *   Border: `#E2E8F0` (Slate 200).
    *   Text Primary: `#0F172A` (Slate 900).
    *   Text Secondary: `#64748B` (Slate 500).
*   **Brand Primary**: `#4F46E5` (Indigo 600) - Focus states, Primary buttons.
*   **Semantic**:
    *   **Inflow (Payouts)**: `#10B981` (Emerald 500). Bg: `#ECFDF5` (Emerald 50).
    *   **Outflow (Bills)**: `#EF4444` (Red 500). Bg: `#FEF2F2` (Red 50).
    *   **Tax/Compliance**: `#F59E0B` (Amber 500). Bg: `#FFFBEB` (Amber 50).
    *   **Tasks**: `#64748B` (Slate 500). Bg: `#F1F5F9` (Slate 100).

### Typography (Inter)
*   **H1**: 24px / SemiBold / Tracking-tight.
*   **H2 (Sidebar Sections)**: 16px / SemiBold / Text-Zinc-800.
*   **Day Number**: 14px / Medium / Text-Zinc-600.
*   **Event Chip Text**: 11px / Medium / Start truncate.
*   **Metric (Sidebar)**: 28px / SemiBold / Tabular-nums.

### Styles
*   **Card Design**: `rounded-xl`, `border border-zinc-200`, `shadow-sm`.
*   **Grid**: `border-collapse` or `gap-px bg-zinc-200` type grid. Use `gap-px` approach for clean separators without double borders.
*   **Event Chip**: `h-5`, `rounded`, `px-1.5`, `text-[10px]`.

## 5. States & Interactions
*   **Dense Data**: Show max 3 chips. "More" link opens sidebar focus.
*   **Overdue**:
    *   Chip: Red border or icon.
    *   Sidebar: Pinned to top.
*   **Empty State (New User)**:
    *   Grid is empty.
    *   Sidebar shows "Get Started" checklist (Connect Bank, Add Subscription, Set Tax Reminder).
*   **Hover**:
    *   Grid Cell: `bg-zinc-50`.
    *   Event Chip: `brightness-95`.

## 6. Implementation Notes
*   **Responsiveness**: On mobile, stack columns (Grid above Sidebar). Grid becomes just 1-2 rows or switches to Agenda view automatically.
*   **Data Fetching**: Fetch range `start_date` to `end_date` (Month view). sidebar fetches detailed list for range.
