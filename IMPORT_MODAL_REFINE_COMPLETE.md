# ✅ Import Modal Refinement Complete

We have refined the Import Transactions modal to reduce redundancy and unify the visual language.

## 🎨 Key Improvemens

### 1. UX Redundancy Fix
*   **Excel Card Removed**: Deleted the redundant "Excel / CSV" card from the bottom grid, as the primary Drag & Drop zone explicitly handles these files now.
*   **Clearer Instructions**: Added subtext "Supports .CSV, .XLSX, and .TXT formats" to the drop zone header to confirm file support.
*   **Actionable Label**: Changed "Upload Files" button to "Select File" for clarity.

### 2. Iconography & Visuals
*   **Unified Styles**: Switched from mixed assets (3D logos) to consistent Lucid React icons (`FileSpreadsheet`, `ShoppingBag`, `Link`).
*   **Consolidated Grid**:
    *   **Google Sheets**: Now uses a green `FileSpreadsheet` icon.
    *   **Shopify Integration**: Added a new card with a `ShoppingBag` icon in chartreuse/green to match Shopify brand colors.
    *   **Coming Soon**: Added a distinct "SOON" pill badge to the Paste URL card.

### 3. Drag Zone Polish
*   **Readability**: Increased border contrast (`border-zinc-300`) and used a dashed style for better affordance.
*   **Hover States**: Added hover effects to interaction elements.

## 📁 Files Updated
*   `components/layout/import-modal.tsx`: Refined the render logic for the method selection view.

## 🚀 Next Steps
1.  Open the "Import Transactions" modal (`/purchases` -> New Expense).
2.  Verify the new layout with the Shopify button.
3.  Test Drag & Drop interactions.
