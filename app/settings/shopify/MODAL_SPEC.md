# Connect Shopify Modal - Design Specification

## 1. High-Level Concept
The redesigned modal focuses on **trust, clarity, and friction reduction**. We move away from the generic "pop-up" feel to specific, reassuring "integration flow". The design uses a clean, left-aligned layout typical of professional SaaS tools (like Linear or Vercel), emphasizing that this is a secure hand-off to Shopify.

Key improvements:
- **Trust Anchor**: We use the official Shopify logo icon next to the input to visually confirm "this is the right place".
- **Precise Guidance**: We clarify exactly *which* URL to use (`.myshopify.com` vs custom domain) with helper text, reducing common user errors.
- **Transparent Security**: We explicitly state "Read-only access" and "No password sharing" to alleviate anxiety.

## 2. Layout Description
Width: `480px` (fixed).
Padding: `p-6` (24px).

**Structure (Top to Bottom):**
1.  **Header Row**:
    *   Left: Shopify Logo (Green bag with bolt) - 24x24px.
    *   Right: Close 'X' Icon (ghost button).
2.  **Title Block** (Spacing `mt-4`):
    *   Title: "Connect your Shopify store"
    *   Description: "Bookify will sync your orders, calculate COGS, and track tax nexus automatically."
3.  **Form Area** (Spacing `mt-6`):
    *   Label: "Shop Domain"
    *   Input Group:
        *   Prefix/Icon inside input? No, keep simple. Maybe `.myshopify.com` suffix? Better to let user type it but provide helper.
        *   Input Field.
    *   Helper Text: "This is your admin URL, e.g. `your-brand.myshopify.com`."
4.  **Action Area** (Spacing `mt-6`):
    *   Primary Button: Full width.
    *   Trust Copy (Spacing `mt-3`): "Redirects to Shopify Secure Login. tailored permissions only."

## 3. Exact Copy
*   **Title**: Connect Shopify
*   **Description**: Sync orders, refunds, and payouts to automate your bookkeeping.
*   **Label**: Store URL
*   **Placeholder**: `your-store.myshopify.com`
*   **Helper Text**: Use the `.myshopify.com` address found in your Shopify Admin URL.
*   **Button Default**: Connect Store
*   **Button Loading**: Connecting...
*   **Trust Microcopy**: You will be redirected to Shopify to approve access. We never see your password.
*   **Error (Empty)**: Please enter your store URL.
*   **Error (Invalid)**: Please use a valid `.myshopify.com` address.

## 4. Visual Design Spec

### Colors
*   **Background**: `#FFFFFF` (White)
*   **Backdrop**: `#000000` at 40% opacity (`bg-black/40 backdrop-blur-sm`).
*   **Text Primary**: `#18181B` (Zinc 900)
*   **Text Secondary**: `#71717A` (Zinc 500)
*   **Border**: `#E4E4E7` (Zinc 200)
*   **Primary Button**: `#96BF48` (Shopify Green-ish) OR `#4F46E5` (Bookify Brand). Let's use **Bookify Brand Indigo** (`#4F46E5`) to maintain consistent "CTA" language, but maybe a Shopify green badge for the logo.
*   **Error**: `#E11D48` (Rose 600)

### Typography (Inter)
*   **Title**: 18px / SemiBold / Tracking-tight.
*   **Body**: 14px / Regular / Leading-relaxed / Zinc-500.
*   **Label**: 13px / Medium / Zinc-700.
*   **Input**: 14px / Regular.
*   **Helper**: 12px / Regular / Zinc-500.
*   **Button**: 14px / Medium.

### Component Styles
*   **Modal**: `rounded-xl`, `shadow-2xl`.
*   **Input**: `h-10`, `rounded-lg`, `border-zinc-200`, `focus:ring-2 focus:ring-indigo-500/20`.
*   **Button**: `h-10`, `rounded-lg`, `shadow-sm`.

## 5. State Behavior
*   **Default**: Button enabled (or disabled if empty). Input border gray.
*   **Validation Error**: Input border turns Red. Error text appears below input in Red.
*   **Loading**: Button shows Spinner, text changes to "Connecting...", Input disabled, opacity 50%.
*   **Success**: (Handled by redirect usually, but if staying) Icon turns to Green Check, Text "Connected!", Modal closes.

## 6. Implementation Notes
Use `Dialog` or `Modal` component. Ensure `z-index` is high (`z-[100]`).
Autofocus the input on open.
Handle `Enter` key to submit.
