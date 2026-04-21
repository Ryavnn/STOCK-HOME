# Module 5 — Accounting Engine

## Core Principle
Reports are computed in real-time from raw transaction data. **Never store aggregates.**

---

## Profit & Loss (P&L) Logic
- **Revenue**: `SUM(deals.quoted_price)` for `closed` deals.
- **COGS**: `SUM(deals.supplier_cost)` for `closed` deals.
- **Gross Profit**: `Revenue - COGS`.
- **Operating Expenses**: `SUM(payments)` where type is `expense`.
- **Net Profit**: `Gross Profit - Operating Expenses`.

**Implementation**: [report_pnl](file:///c:/Users/Sarah%20N/Desktop/STOCK-HOME/scripts/04-reporting-queries.sql)

---

## Cash Flow Logic
- **Cash In**: `SUM(payments)` where type is `inbound`.
- **Cash Out**: `SUM(payments)` where type is `outbound` or `expense`.
- **Net Cash**: `Cash In - Cash Out`.

**Implementation**: [report_cashflow](file:///c:/Users/Sarah%20N/Desktop/STOCK-HOME/scripts/04-reporting-queries.sql)

---

## Debt Tracking
- **Receivables**: `quoted_price - customer_paid_amount` (Money owed by customers).
- **Payables**: `supplier_cost - supplier_paid_amount` (Money owed to suppliers).

**Implementation**: [report_debt_summary](file:///c:/Users/Sarah%20N/Desktop/STOCK-HOME/scripts/04-reporting-queries.sql)

---

## Performance Requirements
- All reporting queries must use indexes defined in [03-reporting-indexes.sql](file:///c:/Users/Sarah%20N/Desktop/STOCK-HOME/scripts/03-reporting-indexes.sql).
- Use `EXPLAIN ANALYZE` to verify index scans for large datasets.

---

## API Endpoints
- `GET /reports/pnl`: Returns real-time Profit & Loss.
- `GET /reports/cashflow`: Returns liquidity summary.
- `GET /reports/debt`: Returns receivables and payables.
