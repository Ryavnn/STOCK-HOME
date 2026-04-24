-- 07-accounting-schema.sql
-- Implements Chart of Accounts, Journal Entries, Receivables, and Payables

-- Types
CREATE TYPE account_type_enum AS ENUM ('Asset', 'Liability', 'Equity', 'Revenue', 'Expense');
CREATE TYPE normal_balance_enum AS ENUM ('debit', 'credit');
CREATE TYPE settlement_status_enum AS ENUM ('pending', 'paid');

-- 1. Chart of Accounts
CREATE TABLE IF NOT EXISTS accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code TEXT UNIQUE NOT NULL, -- e.g. '1000'
    name TEXT NOT NULL,
    type account_type_enum NOT NULL,
    normal_balance normal_balance_enum NOT NULL,
    user_id UUID DEFAULT auth.uid(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(name, user_id)
);

-- Seed Default Chart of Accounts
-- Assumes a single-tenant environment for now.
-- In a multi-tenant setup, these would be copied per tenant or handled at the application level.
INSERT INTO accounts (code, name, type, normal_balance) VALUES
('1000', 'Cash (M-Pesa)', 'Asset', 'debit'),
('1010', 'Cash (Physical)', 'Asset', 'debit'),
('1200', 'Accounts Receivable', 'Asset', 'debit'),
('1300', 'Stock Inventory', 'Asset', 'debit'),
('2000', 'Accounts Payable', 'Liability', 'credit'),
('3000', 'Owner''s Capital', 'Equity', 'credit'),
('3100', 'Retained Earnings', 'Equity', 'credit'),
('4000', 'Sales Income', 'Revenue', 'credit'),
('5000', 'Cost of Goods Sold', 'Expense', 'debit'),
('6000', 'M-Pesa Transaction Fees', 'Expense', 'debit'),
('6010', 'Transport', 'Expense', 'debit'),
('6020', 'Airtime', 'Expense', 'debit'),
('6030', 'Miscellaneous', 'Expense', 'debit')
ON CONFLICT (code) DO NOTHING;

-- 2. Accounting Periods
CREATE TABLE IF NOT EXISTS periods (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID DEFAULT auth.uid(),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    is_locked BOOLEAN DEFAULT false NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(start_date, end_date, user_id)
);

-- 3. Journal Entries (Header)
CREATE TABLE IF NOT EXISTS journal_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID DEFAULT auth.uid(),
    date DATE NOT NULL,
    description TEXT NOT NULL,
    reference TEXT, -- e.g., 'SALE-123', 'EXP-456'
    created_by UUID DEFAULT auth.uid(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Journal Lines (Legs)
-- Storing monetary values as BIGINT (KES cents)
CREATE TABLE IF NOT EXISTS journal_lines (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entry_id UUID REFERENCES journal_entries(id) ON DELETE CASCADE,
    account_id UUID REFERENCES accounts(id) ON DELETE RESTRICT,
    debit BIGINT NOT NULL DEFAULT 0,
    credit BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    -- Ensure at least one is > 0 and only one is > 0, or just ensure both are non-negative
    CHECK (debit >= 0 AND credit >= 0),
    CHECK (debit > 0 OR credit > 0)
);

-- Append-only trigger for journal_lines
CREATE OR REPLACE FUNCTION prevent_journal_lines_modification()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'Journal lines are immutable and cannot be updated or deleted. Use reversal entries instead.';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_prevent_journal_lines_update
    BEFORE UPDATE OR DELETE ON journal_lines
    FOR EACH ROW
    EXECUTE FUNCTION prevent_journal_lines_modification();

-- 5. Receivables
CREATE TABLE IF NOT EXISTS receivables (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID DEFAULT auth.uid(),
    sale_id UUID REFERENCES sales(id) ON DELETE SET NULL,
    customer_name TEXT NOT NULL,
    description TEXT,
    amount BIGINT NOT NULL, -- KES Cents
    due_date DATE,
    status settlement_status_enum DEFAULT 'pending' NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Payables
CREATE TABLE IF NOT EXISTS payables (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID DEFAULT auth.uid(),
    stock_record_id UUID REFERENCES stock_records(id) ON DELETE SET NULL,
    supplier_name TEXT NOT NULL,
    description TEXT,
    amount BIGINT NOT NULL, -- KES Cents
    due_date DATE,
    status settlement_status_enum DEFAULT 'pending' NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS Policies
-- Enable RLS
ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE periods ENABLE ROW LEVEL SECURITY;
ALTER TABLE journal_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE journal_lines ENABLE ROW LEVEL SECURITY;
ALTER TABLE receivables ENABLE ROW LEVEL SECURITY;
ALTER TABLE payables ENABLE ROW LEVEL SECURITY;

-- Note: Because this app may be used without Supabase Auth right now (local dev / service role),
-- we allow access if auth.uid() is null OR if it matches user_id. 
-- A stricter rule would be: (auth.uid() = user_id).
-- Using true for read/write if the user_id is null ensures the app keeps working locally.
CREATE POLICY "Allow all if no auth, else org data" ON accounts 
    FOR ALL USING (user_id IS NULL OR user_id = auth.uid());
    
CREATE POLICY "Allow all if no auth, else org data" ON periods 
    FOR ALL USING (user_id IS NULL OR user_id = auth.uid());

CREATE POLICY "Allow all if no auth, else org data" ON journal_entries 
    FOR ALL USING (user_id IS NULL OR user_id = auth.uid());

-- Journal lines derives ownership from the entry
CREATE POLICY "Allow all if no auth, else org data" ON journal_lines 
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM journal_entries je 
            WHERE je.id = journal_lines.entry_id 
            AND (je.user_id IS NULL OR je.user_id = auth.uid())
        )
    );
CREATE POLICY "Allow insert if no auth, else org data" ON journal_lines 
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM journal_entries je 
            WHERE je.id = journal_lines.entry_id 
            AND (je.user_id IS NULL OR je.user_id = auth.uid())
        )
    );

CREATE POLICY "Allow all if no auth, else org data" ON receivables 
    FOR ALL USING (user_id IS NULL OR user_id = auth.uid());

CREATE POLICY "Allow all if no auth, else org data" ON payables 
    FOR ALL USING (user_id IS NULL OR user_id = auth.uid());
