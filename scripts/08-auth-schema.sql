-- 08-auth-schema.sql
-- Run this in your Supabase SQL Editor

-- 1. Profiles Table
CREATE TYPE user_role AS ENUM ('owner', 'employee');

CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    role user_role NOT NULL DEFAULT 'employee',
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. User Sessions Table
CREATE TABLE IF NOT EXISTS user_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    login_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    logout_time TIMESTAMPTZ,
    role_at_login TEXT NOT NULL
);

-- 3. stock_employee_view
CREATE OR REPLACE VIEW stock_employee_view AS
SELECT
    catalogue_id,
    canonical_name,
    category,
    pricing_mode,
    selling_price,
    specs,
    total_quantity
FROM pos_inventory;

-- 4. Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_sessions ENABLE ROW LEVEL SECURITY;

ALTER TABLE stock_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE catalogue_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE journal_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE journal_lines ENABLE ROW LEVEL SECURITY;
ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE periods ENABLE ROW LEVEL SECURITY;
ALTER TABLE receivables ENABLE ROW LEVEL SECURITY;
ALTER TABLE payables ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies

-- Profiles
CREATE POLICY "Employees can read own profile, Owner reads all" ON profiles
    FOR SELECT USING (
        auth.uid() = id OR 
        (SELECT role FROM profiles WHERE id = auth.uid()) = 'owner'
    );

CREATE POLICY "Owner can insert/update profiles" ON profiles
    FOR ALL USING (
        (SELECT role FROM profiles WHERE id = auth.uid()) = 'owner'
    );

-- user_sessions
CREATE POLICY "Owner reads all sessions" ON user_sessions
    FOR SELECT USING (
        (SELECT role FROM profiles WHERE id = auth.uid()) = 'owner'
    );
CREATE POLICY "Users can insert own session" ON user_sessions
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own session" ON user_sessions
    FOR UPDATE USING (auth.uid() = user_id);

-- Accounting Tables (Owner Only)
CREATE POLICY "Owner full access on journal_entries" ON journal_entries FOR ALL USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'owner');
CREATE POLICY "Owner full access on journal_lines" ON journal_lines FOR ALL USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'owner');
CREATE POLICY "Owner full access on accounts" ON accounts FOR ALL USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'owner');
CREATE POLICY "Owner full access on periods" ON periods FOR ALL USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'owner');
CREATE POLICY "Owner full access on receivables" ON receivables FOR ALL USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'owner');
CREATE POLICY "Owner full access on payables" ON payables FOR ALL USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'owner');

-- Catalogue & Stock Records (Owner Only for base tables - Employees use views)
CREATE POLICY "Owner full access on stock_records" ON stock_records FOR ALL USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'owner');
CREATE POLICY "Owner full access on catalogue_items" ON catalogue_items FOR ALL USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'owner');

-- 6. Alter sales table to track which employee made the sale
ALTER TABLE sales ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id);

-- RLS for Sales
CREATE POLICY "Employees can insert sales" ON sales FOR INSERT WITH CHECK (true);
CREATE POLICY "Owner reads all sales" ON sales FOR SELECT USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'owner');
CREATE POLICY "Employees read own sales" ON sales FOR SELECT USING (user_id = auth.uid());
