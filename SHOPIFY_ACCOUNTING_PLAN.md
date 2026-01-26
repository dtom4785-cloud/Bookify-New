# 📋 Implementation Plan: Expert Accounting Features for Shopify

## AUDIT RESULTS

### Current State:
The Shopify Settings page (`app/settings/shopify/page.tsx`) currently has:
- ✅ Basic Shopify OAuth connection
- ✅ Manual sync button
- ✅ Store connection status
- ❌ **MISSING**: Payout-to-Bank Reconciliation
- ❌ **MISSING**: Landed COGS input fields
- ❌ **MISSING**: Nexus/Tax Threshold tracking
- ❌ **MISSING**: Export to QuickBooks/Xero

---

## IMPLEMENTATION PLAN

### Phase 1: UI Components (Shopify Settings Page)

#### 1.1 Payout Reconciliation Toggle
**Location**: After "Sync Now" section
**UI Design**:
```tsx
<GlassCard className="p-6 border border-black/5">
  <div className="flex items-center justify-between mb-4">
    <div>
      <h3 className="font-bold">Payout-to-Bank Reconciliation</h3>
      <p className="text-sm text-muted-foreground">
        Automatically match Shopify payouts to bank deposits
      </p>
    </div>
    <Toggle enabled={payoutReconciliation} onChange={setPayoutReconciliation} />
  </div>
  
  {payoutReconciliation && (
    <div className="space-y-3 mt-4 pt-4 border-t">
      <Input label="Bank Account" placeholder="Select bank account" />
      <Input label="Payout Schedule" value="Daily" readonly />
      <Badge>Last reconciled: 2 hours ago</Badge>
    </div>
  )}
</GlassCard>
```

#### 1.2 Landed COGS Calculator
**Location**: New expandable section
**UI Design**:
```tsx
<GlassCard className="p-6">
  <h3 className="font-bold mb-4">Landed Cost of Goods Sold (COGS)</h3>
  <p className="text-sm text-muted-foreground mb-4">
    Track additional costs beyond product price
  </p>
  
  <div className="grid grid-cols-2 gap-4">
    <Input label="Shipping Cost %" type="number" placeholder="5.0" />
    <Input label="Import Duties %" type="number" placeholder="2.5" />
    <Input label="Packaging %" type="number" placeholder="1.0" />
    <Input label="Other Fees %" type="number" placeholder="0.5" />
  </div>
  
  <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
    <p className="text-sm font-medium">Estimated Total COGS Markup: 9.0%</p>
    <p className="text-xs text-muted-foreground mt-1">
      Applied to all Shopify products automatically
    </p>
  </div>
</GlassCard>
```

#### 1.3 Nexus/Tax Threshold Tracker
**Location**: New monitoring card
**UI Design**:
```tsx
<GlassCard className="p-6">
  <div className="flex items-center gap-3 mb-4">
    <MapPin className="text-amber-500" />
    <h3 className="font-bold">Sales Tax Nexus Monitoring</h3>
  </div>
  
  <div className="space-y-3">
    {nexusStates.map(state => (
      <div key={state.code} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-white/5 rounded-lg">
        <div>
          <p className="font-medium">{state.name}</p>
          <p className="text-xs text-muted-foreground">Threshold: ${state.threshold.toLocaleString()}</p>
        </div>
        <div className="text-right">
          <p className="font-bold">${state.current.toLocaleString()}</p>
          <ProgressBar value={(state.current / state.threshold) * 100} />
          <p className="text-xs text-muted-foreground">{state.percentage}% of threshold</p>
        </div>
      </div>
    ))}
  </div>
  
  <Button className="w-full mt-4">Configure States</Button>
</GlassCard>
```

#### 1.4 Export to Accounting Software
**Location**: New action section
**UI Design**:
```tsx
<GlassCard className="p-6">
  <h3 className="font-bold mb-4">Export to Accounting Software</h3>
  
  <div className="grid grid-cols-2 gap-4">
    <Button variant="outline" className="flex items-center gap-2">
      <img src="/quickbooks-logo.svg" className="w-5 h-5" />
      Export to QuickBooks
    </Button>
    <Button variant="outline" className="flex items-center gap-2">
      <img src="/xero-logo.svg" className="w-5 h-5" />
      Export to Xero
    </Button>
  </div>
  
  <div className="mt-4 space-y-2">
    <label className="text-sm font-medium">Date Range</label>
    <DateRangePicker />
    <Checkbox label="Include Shopify fees" checked />
    <Checkbox label="Include shipping costs" checked />
    <Checkbox label="Group by product category" />
  </div>
</GlassCard>
```

---

### Phase 2: Backend Logic

#### 2.1 Database Schema
```sql
-- Payout reconciliation settings
CREATE TABLE shopify_payout_settings (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  enabled BOOLEAN DEFAULT false,
  bank_account_id BIGINT,
  auto_reconcile BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- COGS settings
CREATE TABLE shopify_cogs_settings (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  shipping_percentage DECIMAL(5,2) DEFAULT 0,
  duties_percentage DECIMAL(5,2) DEFAULT 0,
  packaging_percentage DECIMAL(5,2) DEFAULT 0,
  other_fees_percentage DECIMAL(5,2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Nexus tracking
CREATE TABLE tax_nexus_states (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  state_code VARCHAR(2),
  state_name VARCHAR(50),
  threshold_amount DECIMAL(12,2),
  current_sales DECIMAL(12,2) DEFAULT 0,
  last_updated TIMESTAMP DEFAULT NOW()
);
```

#### 2.2 API Routes

**`/api/shopify/payout-reconciliation`**
- GET: Fetch reconciliation settings
- POST: Update settings
- Logic: Match Shopify payouts to bank transactions

**`/api/shopify/cogs`**
- GET: Fetch COGS settings
- POST: Update percentages
- Logic: Calculate landed costs for products

**`/api/shopify/nexus`**
- GET: Fetch nexus states and thresholds
- POST: Add/update state monitoring
- Logic: Track sales by state, alert when approaching threshold

**`/api/export/quickbooks`**
- POST: Generate QuickBooks IIF file
- Logic: Format transactions, apply COGS, export

**`/api/export/xero`**
- POST: Generate Xero CSV
- Logic: Format for Xero import spec

---

### Phase 3: State Management

```tsx
// hooks/useShopifyAccounting.ts
export function useShopifyAccounting() {
  const [payoutSettings, setPayoutSettings] = useState(null);
  const [cogsSettings, setCogsSettings] = useState(null);
  const [nexusStates, setNexusStates] = useState([]);
  
  const updatePayoutSettings = async (settings) => {
    // API call
  };
  
  const calculateLandedCost = (productCost) => {
    // Apply COGS percentages
  };
  
  const checkNexusThresholds = async () => {
    // Check if approaching thresholds
  };
  
  return {
    payoutSettings,
    cogsSettings,
    nexusStates,
    updatePayoutSettings,
    calculateLandedCost,
    checkNexusThresholds
  };
}
```

---

### Phase 4: Mobile Responsiveness

All new components will use:
- Tailwind responsive classes (`md:`, `lg:`)
- Collapsible sections on mobile
- Touch-friendly buttons (min 44px height)
- Horizontal scroll for tables

---

## PRIORITY ORDER

1. **High Priority**: Landed COGS (most requested by accountants)
2. **High Priority**: Export to QuickBooks/Xero (critical for tax season)
3. **Medium Priority**: Nexus tracking (compliance feature)
4. **Medium Priority**: Payout reconciliation (automation feature)

---

## ESTIMATED TIMELINE

- Phase 1 (UI): 4-6 hours
- Phase 2 (Backend): 8-10 hours
- Phase 3 (State Management): 2-3 hours
- Phase 4 (Testing): 2-3 hours

**Total**: 16-22 hours

---

## NEXT STEPS

1. ✅ Approve this plan
2. Create database migrations
3. Build UI components
4. Implement API routes
5. Test with Antigravity Browser Agent
6. Deploy to production

Ready to proceed? 🚀
