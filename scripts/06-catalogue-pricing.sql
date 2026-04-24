-- 06-catalogue-pricing.sql
-- Implements centralized pricing engine for laptops (automatic) and phones (manual).

-- Create Enum for pricing mode
CREATE TYPE pricing_mode_enum AS ENUM ('auto', 'manual');

-- 1. Create catalogue_items table
CREATE TABLE IF NOT EXISTS catalogue_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    canonical_name TEXT UNIQUE NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('laptop', 'phone', 'tablet', 'monitor', 'accessory', 'other')),
    pricing_mode pricing_mode_enum NOT NULL DEFAULT 'auto',
    wholesale_price NUMERIC(12,2) NOT NULL DEFAULT 0,
    selling_price NUMERIC(12,2) NOT NULL DEFAULT 0,
    margin NUMERIC(12,2) GENERATED ALWAYS AS (selling_price - wholesale_price) STORED,
    specs JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Create function to calculate selling price based on business rules
CREATE OR REPLACE FUNCTION calculate_catalogue_selling_price()
RETURNS TRIGGER AS $$
DECLARE
    calculated_markup NUMERIC(12,2);
BEGIN
    -- Business Rule: Laptops use automatic tier-based markup pricing.
    IF NEW.category = 'laptop' THEN
        NEW.pricing_mode := 'auto';
        
        IF NEW.wholesale_price <= 60000 THEN
            calculated_markup := 8000;
        ELSIF NEW.wholesale_price <= 100000 THEN
            calculated_markup := 10000;
        ELSIF NEW.wholesale_price <= 150000 THEN
            calculated_markup := 15000;
        ELSE
            calculated_markup := 20000;
        END IF;
        
        NEW.selling_price := NEW.wholesale_price + calculated_markup;
        
    -- Business Rule: Phones use manual selling prices.
    ELSIF NEW.category = 'phone' THEN
        NEW.pricing_mode := 'manual';
        -- For phones, selling_price is manually entered, so we don't overwrite it
        -- unless it's not set. If the user provided a selling_price in the insert/update, it is preserved.
    ELSE
        -- Default for other categories
        NEW.pricing_mode := 'manual';
    END IF;

    NEW.updated_at := NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 3. Create trigger to run before insert or update on catalogue_items
DROP TRIGGER IF EXISTS trg_calculate_pricing ON catalogue_items;
CREATE TRIGGER trg_calculate_pricing
    BEFORE INSERT OR UPDATE OF wholesale_price, category ON catalogue_items
    FOR EACH ROW
    EXECUTE FUNCTION calculate_catalogue_selling_price();

-- 4. Add a view for POS that joins catalogue items with the latest wholesaler info
CREATE OR REPLACE VIEW pos_inventory AS
SELECT DISTINCT ON (c.canonical_name)
    c.id AS catalogue_id,
    c.canonical_name,
    c.category,
    c.pricing_mode,
    c.selling_price,
    c.margin,
    c.specs,
    s.wholesaler_name,
    s.price AS min_wholesale_price
FROM catalogue_items c
LEFT JOIN stock_records s ON c.canonical_name = s.canonical_item_id
ORDER BY c.canonical_name, s.created_at DESC;
