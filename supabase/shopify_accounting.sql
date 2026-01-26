-- Shopify Accounting Features Database Schema

-- 1. Payout reconciliation settings
CREATE TABLE IF NOT EXISTS shopify_payout_settings (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    enabled BOOLEAN DEFAULT false,
    bank_account_name TEXT,
    auto_reconcile BOOLEAN DEFAULT true,
    payout_schedule TEXT DEFAULT 'daily',
    last_reconciled_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id)
);

-- 2. COGS (Cost of Goods Sold) settings
CREATE TABLE IF NOT EXISTS shopify_cogs_settings (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    shipping_percentage DECIMAL(5,2) DEFAULT 0,
    duties_percentage DECIMAL(5,2) DEFAULT 0,
    packaging_percentage DECIMAL(5,2) DEFAULT 0,
    other_fees_percentage DECIMAL(5,2) DEFAULT 0,
    apply_automatically BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id)
);

-- 3. Tax nexus state tracking
CREATE TABLE IF NOT EXISTS tax_nexus_states (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    state_code VARCHAR(2) NOT NULL,
    state_name VARCHAR(50) NOT NULL,
    threshold_amount DECIMAL(12,2) NOT NULL,
    current_sales DECIMAL(12,2) DEFAULT 0,
    transaction_count INTEGER DEFAULT 0,
    alert_threshold_percentage INTEGER DEFAULT 80,
    is_active BOOLEAN DEFAULT true,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, state_code)
);

-- 4. Export history tracking
CREATE TABLE IF NOT EXISTS accounting_exports (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    export_type TEXT NOT NULL, -- 'quickbooks', 'xero'
    date_from DATE NOT NULL,
    date_to DATE NOT NULL,
    transaction_count INTEGER,
    include_fees BOOLEAN DEFAULT true,
    include_shipping BOOLEAN DEFAULT true,
    group_by_category BOOLEAN DEFAULT false,
    file_name TEXT,
    exported_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE shopify_payout_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE shopify_cogs_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE tax_nexus_states ENABLE ROW LEVEL SECURITY;
ALTER TABLE accounting_exports ENABLE ROW LEVEL SECURITY;

-- RLS Policies for shopify_payout_settings
CREATE POLICY "Users can view own payout settings"
    ON shopify_payout_settings FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own payout settings"
    ON shopify_payout_settings FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own payout settings"
    ON shopify_payout_settings FOR UPDATE
    USING (auth.uid() = user_id);

-- RLS Policies for shopify_cogs_settings
CREATE POLICY "Users can view own COGS settings"
    ON shopify_cogs_settings FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own COGS settings"
    ON shopify_cogs_settings FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own COGS settings"
    ON shopify_cogs_settings FOR UPDATE
    USING (auth.uid() = user_id);

-- RLS Policies for tax_nexus_states
CREATE POLICY "Users can view own nexus states"
    ON tax_nexus_states FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own nexus states"
    ON tax_nexus_states FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own nexus states"
    ON tax_nexus_states FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own nexus states"
    ON tax_nexus_states FOR DELETE
    USING (auth.uid() = user_id);

-- RLS Policies for accounting_exports
CREATE POLICY "Users can view own exports"
    ON accounting_exports FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own exports"
    ON accounting_exports FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Indexes for performance
CREATE INDEX idx_payout_settings_user ON shopify_payout_settings(user_id);
CREATE INDEX idx_cogs_settings_user ON shopify_cogs_settings(user_id);
CREATE INDEX idx_nexus_states_user ON tax_nexus_states(user_id);
CREATE INDEX idx_nexus_states_active ON tax_nexus_states(user_id, is_active);
CREATE INDEX idx_exports_user_date ON accounting_exports(user_id, exported_at DESC);

-- Function to calculate total COGS markup
CREATE OR REPLACE FUNCTION calculate_total_cogs_markup(user_uuid UUID)
RETURNS DECIMAL(5,2) AS $$
DECLARE
    total_markup DECIMAL(5,2);
BEGIN
    SELECT 
        COALESCE(shipping_percentage, 0) + 
        COALESCE(duties_percentage, 0) + 
        COALESCE(packaging_percentage, 0) + 
        COALESCE(other_fees_percentage, 0)
    INTO total_markup
    FROM shopify_cogs_settings
    WHERE user_id = user_uuid;
    
    RETURN COALESCE(total_markup, 0);
END;
$$ LANGUAGE plpgsql;
