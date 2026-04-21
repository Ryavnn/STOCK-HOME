import { ReportsRepository } from '@/repositories/reportsRepository';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MetricCard } from '@/components/dashboard/metric-card';

export const revalidate = 60;

function fmt(n: number) {
  return `KES ${Math.abs(n).toLocaleString('en-KE', { maximumFractionDigits: 0 })}`;
}

export default async function AccountingPage() {
  const pnl = await ReportsRepository.getPnLReport();

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-slate-900">Accounting</h2>
        <p className="text-slate-500">Real-time Profit & Loss — computed from raw transactions.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard title="Gross Revenue" value={fmt(pnl.total_revenue)} description="from closed deals" />
        <MetricCard title="Total COGS" value={fmt(pnl.total_cogs)} description="cost of goods + delivery" />
        <MetricCard title="Net Profit" value={fmt(pnl.net_profit)} description="after all expenses"
          trend={pnl.net_profit >= 0 ? `+${((pnl.net_profit / (pnl.total_revenue || 1)) * 100).toFixed(1)}%` : undefined}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">Profit & Loss Statement</CardTitle>
        </CardHeader>
        <CardContent className="space-y-0">
          {[
            { label: 'Total Revenue', value: pnl.total_revenue, color: 'text-emerald-700', sign: '' },
            { label: 'Less: COGS', value: pnl.total_cogs, color: 'text-rose-700', sign: '-' },
          ].map((row) => (
            <div key={row.label} className="flex justify-between border-b py-4">
              <span className="font-semibold text-slate-700">{row.label}</span>
              <span className={`font-mono text-lg font-bold ${row.color}`}>
                {row.sign}{fmt(row.value)}
              </span>
            </div>
          ))}
          <div className="flex justify-between border-b bg-slate-100 px-3 py-4 rounded-lg my-2">
            <span className="font-bold text-slate-900">Gross Profit</span>
            <span className="font-bold font-mono text-xl text-slate-900">{fmt(pnl.gross_profit)}</span>
          </div>
          <div className="flex justify-between border-b py-4">
            <span className="font-semibold text-slate-700">Operating Expenses</span>
            <span className="font-mono text-lg font-bold text-rose-700">-{fmt(pnl.total_expenses)}</span>
          </div>
          <div className="flex justify-between pt-4">
            <span className="text-lg font-bold text-slate-900">Net Operating Income</span>
            <span className={`text-xl font-bold font-mono ${pnl.net_profit >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
              {fmt(pnl.net_profit)}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
