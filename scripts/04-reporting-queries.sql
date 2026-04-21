-- Module 5: Reporting Engine Queries
-- Focus: Real-time computation from raw tables (No stored aggregates)

-- 1. PROFIT & LOSS (P&L)
-- Computes Revenue, COGS, Gross Profit, and Net Profit
CREATE OR REPLACE VIEW report_pnl AS
WITH totals AS (
    SELECT 
        COALESCE(SUM(quoted_price), 0) as total_revenue,
        COALESCE(SUM(supplier_cost), 0) as total_cogs
    FROM deals 
    WHERE status = 'closed'
),
expenses AS (
    SELECT 
        COALESCE(SUM(amount), 0) as total_expenses 
    FROM payments 
    WHERE type = 'expense' AND deleted_at IS NULL
)
SELECT 
    t.total_revenue,
    t.total_cogs,
    (t.total_revenue - t.total_cogs) as gross_profit,
    e.total_expenses as operating_expenses,
    (t.total_revenue - t.total_cogs - e.total_expenses) as net_profit
FROM totals t, expenses e;


-- 2. CASH FLOW SUMMARY
-- Computes actual liquidity based on payment movement
CREATE OR REPLACE VIEW report_cashflow AS
SELECT 
    COALESCE(SUM(amount) FILTER (WHERE type = 'inbound'), 0) as cash_in,
    COALESCE(SUM(amount) FILTER (WHERE type = 'outbound' OR type = 'expense'), 0) as cash_out,
    (COALESCE(SUM(amount) FILTER (WHERE type = 'inbound'), 0) - 
     COALESCE(SUM(amount) FILTER (WHERE type = 'outbound' OR type = 'expense'), 0)) as net_cash_flow
FROM payments
WHERE deleted_at IS NULL;


-- 3. OUTSTANDING DEBT (RECEIVABLES & PAYABLES)
-- Uses the deal_financials view to aggregate global debt
CREATE OR REPLACE VIEW report_debt_summary AS
SELECT 
    SUM(receivable_balance) as total_receivables, -- Money owed to us
    SUM(payable_balance) as total_payables,       -- Money we owe suppliers
    (SUM(receivable_balance) - SUM(payable_balance)) as net_debt_position
FROM deal_financials
WHERE status != 'closed' AND status != 'cancelled';


-- 4. AGING RECEIVABLES (Sample Query)
-- Useful for identifying overdue payments
-- Can be filtered by: WHERE days_outstanding > 30
CREATE OR REPLACE VIEW report_aging_receivables AS
SELECT 
    deal_id,
    receivable_balance,
    EXTRACT(DAY FROM (NOW() - created_at)) as days_outstanding
FROM deal_financials
WHERE receivable_balance > 0;
