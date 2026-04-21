-- Module 3 & 4: Financial Schema Setup
-- Focus: Payments as Source of Truth, Derived Totals

-- 1. Tables
CREATE TABLE IF NOT EXISTS deals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    status TEXT NOT NULL DEFAULT 'inquiry' 
        CHECK (status IN ('inquiry', 'quoted', 'confirmed', 'sourcing', 'ready', 'delivered', 'closed', 'cancelled')),
    quoted_price DECIMAL(12,2) NOT NULL DEFAULT 0,
    supplier_cost DECIMAL(12,2) NOT NULL DEFAULT 0,
    delivery_cost DECIMAL(12,2) NOT NULL DEFAULT 0,
    supplier_id UUID,
    catalogue_item_id UUID,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    deal_id UUID NOT NULL REFERENCES deals(id) ON DELETE RESTRICT,
    amount DECIMAL(12,2) NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('inbound', 'outbound', 'expense')),
    method TEXT,
    transaction_id TEXT, -- M-Pesa or other reference
    date TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ -- For Soft Deletes
);

-- 2. Derived Financial View
-- This is the ONLY way to view deal totals (derived from payments)
CREATE OR REPLACE VIEW deal_financials AS
SELECT 
    d.id AS deal_id,
    d.status,
    d.quoted_price,
    d.supplier_cost,
    d.delivery_cost,
    -- Customer Payments (Inbound)
    COALESCE(SUM(p.amount) FILTER (WHERE p.type = 'inbound' AND p.deleted_at IS NULL), 0) AS customer_paid_amount,
    -- Supplier Payments (Outbound)
    COALESCE(SUM(p.amount) FILTER (WHERE p.type = 'outbound' AND p.deleted_at IS NULL), 0) AS supplier_paid_amount,
    -- Margins
    (d.quoted_price - d.supplier_cost - d.delivery_cost) AS net_margin,
    -- Balances
    (d.quoted_price - COALESCE(SUM(p.amount) FILTER (WHERE p.type = 'inbound' AND p.deleted_at IS NULL), 0)) AS receivable_balance,
    (d.supplier_cost - COALESCE(SUM(p.amount) FILTER (WHERE p.type = 'outbound' AND p.deleted_at IS NULL), 0)) AS payable_balance
FROM deals d
LEFT JOIN payments p ON d.id = p.deal_id
GROUP BY d.id;
