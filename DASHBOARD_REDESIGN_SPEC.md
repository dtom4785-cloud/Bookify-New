# 🎨 Bookify Dashboard Redesign Specification

**Version**: 1.0  
**Designer**: Antigravity (Senior UX Principal)  
**Theme**: "Calm, Confident, Premium"

---

## 1. Design Philosophy

The new dashboard shifts from a "data dump" to a **financial narrative**. We prioritize clarity over density.

*   **De-noise**: Remove unnecessary decorative icons, heavy glassmorphism, and excessive borders.
*   **Hierarchy**: Net Income is the protagonist. Everything else supports it.
*   **Typography**: Use system fonts (Inter/SF Pro) with tighter tracking and purposeful weight.
*   **Color**: Semantic only. Green/Red for trends, greyscale for structure. No decorative gradients.

---

## 2. Typography System

Using `Inter` (or system default sans-serif).

*   **Hero Value (Net Income)**: `text-5xl font-semibold tracking-tight text-foreground`
*   **Section Headers**: `text-lg font-medium text-foreground tracking-tight`
*   **Card Labels**: `text-sm font-medium text-muted-foreground`
*   **Table Headers**: `text-xs font-medium text-muted-foreground uppercase tracking-wider`
*   **Body Text**: `text-sm font-normal text-foreground`
*   **Secondary Text**: `text-xs text-muted-foreground`

---

## 3. Color Palette & Styling

*   **Background**: `bg-zinc-50` (Light) / `bg-zinc-950` (Dark). A calm, flat foundation.
*   **Cards**:
    *   **Surface**: `bg-white` (Light) / `bg-zinc-900` (Dark).
    *   **Border**: `border-zinc-200/50` (Light) / `border-zinc-800/50` (Dark). Slim, precise lines.
    *   **Shadow**: `shadow-sm` (Subtle 1px/2px elevation). No heavy drops.
    *   **Rounded**: `rounded-xl`.
*   **Accents**:
    *   **Primary**: `text-zinc-900` (Light) / `text-zinc-50` (Dark).
    *   **Positive**: `text-emerald-600` / `bg-emerald-50`.
    *   **Negative**: `text-rose-600` / `bg-rose-50`.
    *   **Neutral Brand**: `text-indigo-600` (Sparingly used for primary actions only).

---

## 4. Component styling Rules

### The "Clean Card"
Instead of "GlassCard", we interpret the new card style as:
```tsx
<div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm p-6">
  {/* Content */}
</div>
```
*Note: We will refactor `GlassCard` to be less "glassy" and more "solid/premium".*

### Buttons
*   **Primary**: Solid black/white. No gradients. `bg-primary text-primary-foreground hover:opacity-90`.
*   **Secondary**: Outline or Ghost. `border border-input hover:bg-accent`.

---

## 5. Layout & Grid Strategy

The layout remains a 12-column grid but with adjusted spatial relationships.

### Section 1: The "Anchor" (Net Income)
*   **Span**: Full width (or prominent left).
*   **Content**: Just the Net Income value, a subtle trend indicator, and a minimalist sparkline.
*   **Why**: It anchors the user immediately.

### Section 2: Financial Health (KPIs)
*   **Style**: 3-column grid. Revenue, Expenses, Tax.
*   **Change**: Remove icons. Use simple label + value + trend pill.

### Section 3: Performance (Chart)
*   **Style**: Clean line chart. Minimal grid lines.
*   **Interaction**: Hover tooltip only. No visible dots by default.

### Section 4: Breakdown & Activity
*   **Style**: Split view. 
    *   Left: Donut chart (Spending).
    *   Right: Transaction feed.
*   **Transactions**: Remove "rows", use "clean list" style with avatars/logos.

---

## 6. Implementation Plan

1.  **Refine Global CSS**: Tune colors and contrast.
2.  **Update `GlassCard`**: Remove excessive blur/opacity, standardize borders.
3.  **Sidebar**: Simplify to text + icon, active state is a subtle vertical pill.
4.  **Dashboard Page (`page.tsx`)**: Reconstruct the grid using the new components.

This spec promotes a "Trust-Critical" aesthetic.
