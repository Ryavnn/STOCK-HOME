# Module 7 — Dashboard

## Core Principle
**One Screen, Full Business State.**

---

## Real-Time Metrics
- **Today's Revenue**: Computed from `deals` closed today.
- **Today's Profit**: Revenue - COGS for today's deals.
- **Cash Exposure**: Live risk level from `report_cashflow`.
- **Outstanding Receivables**: Total money owed to the business.

---

## KPI Calculations
- **Average Deal Value**: `total_revenue / deal_count`.
- **Average Margin**: `total_profit / deal_count`.

---

## Performance Requirement
- Dashboard must load in **< 2s**.
- Use the indexed reporting views (`report_pnl`, `report_cashflow`).
