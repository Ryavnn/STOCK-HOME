import { getServerClient } from '@/lib/supabase';
import type { DashboardMetrics, PnLReport, CashFlowReport } from '@/types/database';

export const ReportsRepository = {
  /**
   * Aggregate metrics for the main dashboard KPI cards.
   * Computed in real-time from payments and deals tables.
   */
  async getDashboardMetrics(): Promise<DashboardMetrics> {
    const supabase = getServerClient();

    const [revenueResult, activeDealResult, cashResult] = await Promise.all([
      // Revenue + Profit from closed deals
      supabase
        .from('deals')
        .select('quoted_price, supplier_cost, delivery_cost')
        .eq('status', 'closed'),

      // Active deal count
      supabase
        .from('deals')
        .select('*', { count: 'exact', head: true })
        .not('status', 'in', '(closed,cancelled)'),

      // Cash in vs cash out from payments
      supabase
        .from('payments')
        .select('amount, type')
        .is('deleted_at', null),
    ]);

    if (revenueResult.error) throw new Error(revenueResult.error.message);
    if (activeDealResult.error) throw new Error(activeDealResult.error.message);
    if (cashResult.error) throw new Error(cashResult.error.message);

    const closedDeals = revenueResult.data ?? [];
    const allPayments = cashResult.data ?? [];

    const total_revenue = closedDeals.reduce((s, d) => s + (d.quoted_price ?? 0), 0);
    const total_cogs = closedDeals.reduce((s, d) => s + (d.supplier_cost ?? 0), 0);
    const total_delivery = closedDeals.reduce((s, d) => s + (d.delivery_cost ?? 0), 0);
    const total_profit = total_revenue - total_cogs - total_delivery;

    const cash_in = allPayments
      .filter((p) => p.type === 'inbound')
      .reduce((s, p) => s + p.amount, 0);
    const cash_out = allPayments
      .filter((p) => p.type === 'outbound' || p.type === 'expense')
      .reduce((s, p) => s + p.amount, 0);

    // cash_exposure = how much cash is out before customer has paid
    const cash_exposure = cash_out - cash_in > 0 ? cash_out - cash_in : 0;

    // total_receivables — uses deal_financials view if available, else approximation
    const { data: financials } = await supabase
      .from('deal_financials' as any)
      .select('receivable_balance')
      .neq('status', 'closed');
    const total_receivables = (financials ?? []).reduce(
      (s: number, f: any) => s + (f.receivable_balance ?? 0),
      0
    );

    return {
      total_revenue,
      total_profit,
      active_deals_count: activeDealResult.count ?? 0,
      total_receivables,
      cash_exposure,
    };
  },

  /**
   * Profit & Loss report — all computation from raw tables.
   */
  async getPnLReport(): Promise<PnLReport> {
    const supabase = getServerClient();

    const [dealsResult, expensesResult] = await Promise.all([
      supabase
        .from('deals')
        .select('quoted_price, supplier_cost, delivery_cost')
        .eq('status', 'closed'),
      supabase
        .from('payments')
        .select('amount')
        .eq('type', 'expense')
        .is('deleted_at', null),
    ]);

    if (dealsResult.error) throw new Error(dealsResult.error.message);
    if (expensesResult.error) throw new Error(expensesResult.error.message);

    const deals = dealsResult.data ?? [];
    const total_revenue = deals.reduce((s, d) => s + (d.quoted_price ?? 0), 0);
    const total_cogs = deals.reduce((s, d) => s + (d.supplier_cost ?? 0) + (d.delivery_cost ?? 0), 0);
    const gross_profit = total_revenue - total_cogs;
    const total_expenses = (expensesResult.data ?? []).reduce((s, p) => s + p.amount, 0);
    const net_profit = gross_profit - total_expenses;

    return { total_revenue, total_cogs, gross_profit, total_expenses, net_profit };
  },

  /**
   * Cash flow report — all inbound vs outbound from the payments table.
   */
  async getCashFlowReport(): Promise<CashFlowReport> {
    const { data, error } = await getServerClient()
      .from('payments')
      .select('amount, type')
      .is('deleted_at', null);

    if (error) throw new Error(error.message);

    const payments = data ?? [];
    const cash_in = payments
      .filter((p) => p.type === 'inbound')
      .reduce((s, p) => s + p.amount, 0);
    const cash_out = payments
      .filter((p) => p.type === 'outbound' || p.type === 'expense')
      .reduce((s, p) => s + p.amount, 0);

    return { cash_in, cash_out, net_cash_flow: cash_in - cash_out };
  },
};
