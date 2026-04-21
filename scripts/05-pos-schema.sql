-- POS Schema: Sales Table
-- Run this in your Supabase SQL Editor

CREATE TABLE IF NOT EXISTS sales (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    stock_record_id UUID REFERENCES stock_records(id) ON DELETE SET NULL,
    canonical_item_id TEXT NOT NULL,
    item_name TEXT NOT NULL,
    quantity_sold INTEGER NOT NULL DEFAULT 1,
    unit_price NUMERIC(12,2) NOT NULL,
    total_price NUMERIC(12,2) GENERATED ALWAYS AS (quantity_sold * unit_price) STORED,
    customer_name TEXT,
    payment_method TEXT DEFAULT 'cash',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for dashboard KPI queries
CREATE INDEX IF NOT EXISTS idx_sales_created_at ON sales (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_sales_stock_record ON sales (stock_record_id);
