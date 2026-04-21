-- Module 5: Reporting Performance Optimization
-- Focus: Speeding up aggregation on large datasets

-- 1. Optimized Index for P&L calculations (Closed deals only)
-- Helps SUM(quoted_price) and SUM(supplier_cost) for revenue/COGS
CREATE INDEX IF NOT EXISTS idx_deals_closed_metrics 
ON deals (status, quoted_price, supplier_cost) 
WHERE status = 'closed';

-- 2. Optimized Index for Cash Flow
-- Helps SUM(amount) by type while excluding deleted payments
CREATE INDEX IF NOT EXISTS idx_payments_reporting_sum 
ON payments (type, amount) 
WHERE deleted_at IS NULL;

-- 3. Optimized Index for Receivables/Payables (Per Deal)
-- Helps the JOIN in the deal_financials view
CREATE INDEX IF NOT EXISTS idx_payments_deal_lookup 
ON payments (deal_id, type, amount) 
WHERE deleted_at IS NULL;

-- 4. Time-based reporting index
-- Helps filters like 'Created this month'
CREATE INDEX IF NOT EXISTS idx_deals_created_at ON deals (created_at);
CREATE INDEX IF NOT EXISTS idx_payments_date ON payments (date) WHERE deleted_at IS NULL;
