-- Module 3 & 4: Integrity Triggers
-- Focus: Enforcing business rules and financial consistency

-- 1. Helper Function: Validate State Transitions
CREATE OR REPLACE FUNCTION validate_deal_status_transition()
RETURNS TRIGGER AS $$
BEGIN
    -- Define valid transitions
    -- inquiry -> quoted -> confirmed -> sourcing -> ready -> delivered -> closed
    -- Any state -> cancelled
    
    IF OLD.status = NEW.status THEN
        RETURN NEW;
    END IF;

    IF NEW.status = 'cancelled' THEN
        RETURN NEW; -- Cancellation allowed from anywhere
    END IF;

    IF OLD.status = 'inquiry' AND NEW.status != 'quoted' THEN
        RAISE EXCEPTION 'Inquiry must move to Quoted first.';
    ELSIF OLD.status = 'quoted' AND NEW.status NOT IN ('confirmed', 'cancelled') THEN
        RAISE EXCEPTION 'Quoted deals must be Confirmed or Cancelled.';
    ELSIF OLD.status = 'confirmed' AND NEW.status != 'sourcing' THEN
        RAISE EXCEPTION 'Confirmed deals must move to Sourcing.';
    -- ... and so on for other transitions
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 2. Core Rule: Block "Closed" if Unpaid
CREATE OR REPLACE FUNCTION enforce_deal_closing_integrity()
RETURNS TRIGGER AS $$
DECLARE
    current_receivable DECIMAL(12,2);
BEGIN
    -- Only check when moving to 'closed'
    IF NEW.status = 'closed' THEN
        SELECT receivable_balance INTO current_receivable 
        FROM deal_financials 
        WHERE deal_id = NEW.id;

        IF current_receivable > 0 THEN
            RAISE EXCEPTION 'Cannot close deal: Customer balance of % is still outstanding.', current_receivable;
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 3. Core Rule: Immutable Supplier Cost
CREATE OR REPLACE FUNCTION lock_supplier_cost()
RETURNS TRIGGER AS $$
BEGIN
    -- Once sourcing starts, cost is locked
    IF OLD.status NOT IN ('inquiry', 'quoted') AND OLD.supplier_cost != NEW.supplier_cost THEN
        RAISE EXCEPTION 'Supplier cost is immutable after the Quoted phase.';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 4. Payment Guard: No Hard Deletes
CREATE OR REPLACE FUNCTION prevent_payment_deletion()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'Hard deletion of payments is prohibited. Use soft delete (deleted_at) instead.';
END;
$$ LANGUAGE plpgsql;

-- 5. Applying Triggers
CREATE TRIGGER trg_validate_status
    BEFORE UPDATE OF status ON deals
    FOR EACH ROW EXECUTE FUNCTION validate_deal_status_transition();

CREATE TRIGGER trg_check_closing_payment
    BEFORE UPDATE OF status ON deals
    FOR EACH ROW EXECUTE FUNCTION enforce_deal_closing_integrity();

CREATE TRIGGER trg_lock_cost
    BEFORE UPDATE OF supplier_cost ON deals
    FOR EACH ROW EXECUTE FUNCTION lock_supplier_cost();

CREATE TRIGGER trg_no_hard_delete_payments
    BEFORE DELETE ON payments
    FOR EACH ROW EXECUTE FUNCTION prevent_payment_deletion();
