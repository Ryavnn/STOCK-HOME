# Module 4 — Bookkeeping Engine

## Core Principle
The `payments` table is the ONLY financial truth. Everything else is derived.

---

## Transaction Types
1. **Inbound**: Customer Payment.
2. **Outbound**: Supplier Payment.
3. **Expense**: General business costs.

---

## Rules
- Every payment MUST have a `deal_id` (except general expenses).
- **No orphan payments**: Every transaction must be trackable.
- **Soft Deletes**: Use `deleted_at`. Hard deletes are blocked by DB triggers.

---

## Anti-Corruption Rules
- **No Direct Edits**: Totals like `total_paid` are never stored in the `deals` table.
- **Source of Truth**: Always query the `payments` table or `deal_financials` view.

---

## API Endpoints
- `POST /payments`: Record a new transaction.
- `GET /payments`: List transaction history.
- `DELETE /payments/:id`: Soft delete a record.
