# Module 3 — Deal Management System

## Core Principle
A deal is the atomic unit of the business.

All financial activity MUST trace back to a deal.

---

## Data Integrity Rules (Enforced via DB Triggers)

1. A deal cannot be "closed" unless:
   - total_customer_payments >= quoted_price
   - *Enforcement: `trg_check_closing_payment` blocks update if balance > 0.*

2. supplier_cost must be locked at deal creation
   - *Enforcement: `trg_lock_cost` prevents changes after 'quoted' phase.*

3. margin is ALWAYS derived:
   net_margin = quoted_price - supplier_cost - delivery_cost
   - *Enforcement: Real-time calculation in `deal_financials` view.*

---

## State Machine

inquiry → quoted → confirmed → sourcing → ready → delivered → closed

cancelled = terminal state

---

## Required Backend Logic

### Create Deal
- Must link:
  - supplier_id
  - catalogue_item_id
- Snapshot:
  - supplier_cost (immutable after creation)

### Update Status
- Enforce valid transitions only

### Payments Sync
- Deal.customer_paid_amount = SUM(payments WHERE inbound)
- Deal.supplier_paid_amount = SUM(payments WHERE outbound)

DO NOT manually edit these fields.

---

## Edge Cases

- Partial payments
- Supplier paid before customer
- Customer cancels after sourcing

---

## API Endpoints

POST /deals
PATCH /deals/:id
GET /deals
GET /deals/:id

---

## UI Requirements

- Inline margin calculator
- Status dropdown with validation
- Payment summary panel