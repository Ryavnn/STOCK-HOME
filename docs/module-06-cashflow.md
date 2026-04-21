# Module 6 — Cash Flow & Debt Tracker

## Core Principle
**Liquidity > Profit.** Cash flow determines business survival.

---

## Cash Exposure
`cash_exposure = SUM(supplier_paid_amount - customer_paid_amount)`
Calculated across all deals that are NOT in the `closed` state.

---

## Receivables Aging
Buckets for outstanding payments:
- **Current**: 0–7 days
- **Warning**: 8–14 days
- **Critical**: 15+ days

---

## Rules
- Deals auto-calculate receivables if `quoted_price > customer_paid`.
- Payments instantly reduce receivables in real-time views.

---

## UI Components
- **Exposure Widget**: High-level risk assessment.
- **Receivables Table**: List of customers who owe money.
- **Aging Chart**: Visual breakdown of debt seniority.
