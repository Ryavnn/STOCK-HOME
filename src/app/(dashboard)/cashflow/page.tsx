import { ReportsRepository } from '@/repositories/reportsRepository';
import { MetricCard } from '@/components/dashboard/metric-card';
import { ExposureAlert } from '@/components/dashboard/exposure-alert';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DealsRepository } from '@/repositories/dealsRepository';

export const revalidate = 60;

function fmt(n: number) {
  return `KES ${Math.abs(n).toLocaleString('en-KE', { maximumFractionDigits: 0 })}`;
}

export default async function CashflowPage() {
  const [cashflow, metrics] = await Promise.all([
    ReportsRepository.getCashFlowReport(),
    ReportsRepository.getDashboardMetrics(),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-slate-900">Cash Flow</h2>
        <p className="text-slate-500">Monitor liquidity, exposure, and receivables aging.</p>
      </div>

      <ExposureAlert amount={metrics.cash_exposure} count={metrics.active_deals_count} />

      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard title="Total Cash In" value={fmt(cashflow.cash_in)} description="all inbound payments" trend="+0%" />
        <MetricCard title="Total Cash Out" value={fmt(cashflow.cash_out)} description="supplier payouts & costs" />
        <MetricCard
          title="Net Cash Flow"
          value={fmt(cashflow.net_cash_flow)}
          description="current liquidity"
          trend={cashflow.net_cash_flow >= 0 ? '+positive' : '-negative'}
        />
      </div>

      <Card variant="soft">
        <CardHeader>
          <CardTitle className="text-lg font-bold text-slate-900">Outstanding Receivables</CardTitle>
        </CardHeader>
        <CardContent>
          {metrics.total_receivables === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <p className="text-2xl mb-2">✅</p>
              <p className="font-semibold text-emerald-700">All receivables are settled</p>
              <p className="text-sm text-slate-400 mt-1">No outstanding customer balances.</p>
            </div>
          ) : (
            <div className="space-y-6 py-2">
              <div className="flex items-center justify-between rounded-xl bg-white p-4 ring-1 ring-slate-100 shadow-sm">
                <span className="text-sm font-semibold text-slate-700">Total Outstanding</span>
                <span className="text-xl font-extrabold text-rose-700">{fmt(metrics.total_receivables)}</span>
              </div>
              <p className="text-xs text-slate-400 text-center">
                Detailed aging breakdown will appear once the deal_financials view is active in Supabase.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
