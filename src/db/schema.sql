-- Enum for processing status
CREATE TYPE processing_status AS ENUM ('PENDING', 'PROCESSED', 'FAILED_AI', 'FAILED_VALIDATION', 'PARTIAL_SUCCESS');

-- 1. Raw Messages (Unconditional persistence)
CREATE TABLE IF NOT EXISTS raw_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sender_id TEXT NOT NULL,
    raw_text TEXT NOT NULL,
    status processing_status DEFAULT 'PENDING' NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()) NOT NULL
);

-- 2. Item Dictionary (Normalization strategy)
CREATE TABLE IF NOT EXISTS item_dictionary (
    alias TEXT PRIMARY KEY,
    canonical_item_id TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()) NOT NULL
);

-- 3. Stock Records
CREATE TABLE IF NOT EXISTS stock_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    raw_message_id UUID REFERENCES raw_messages(id) ON DELETE SET NULL,
    supplier_id TEXT NOT NULL,
    canonical_item_id TEXT NOT NULL,
    original_item_name TEXT NOT NULL,
    quantity INTEGER,
    price NUMERIC,
    currency TEXT DEFAULT 'KES',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()) NOT NULL
);

-- 4. Process Logs (Audit and Versioning)
CREATE TABLE IF NOT EXISTS process_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    raw_message_id UUID REFERENCES raw_messages(id) ON DELETE CASCADE,
    prompt_version TEXT NOT NULL,
    ai_response_raw JSONB,
    validation_errors JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()) NOT NULL
);

-- Function to update 'updated_at' timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger for raw_messages
CREATE TRIGGER update_raw_messages_updated_at
    BEFORE UPDATE ON raw_messages
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
