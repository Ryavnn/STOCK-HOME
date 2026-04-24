import { SalesRepository } from '@/repositories/salesRepository';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { SalesLedger } from '@/components/bookkeeping/sales-ledger';

export const revalidate = 30;

function fmt(n: number) {
  return `KES ${n.toLocaleString('en-KE', { maximumFractionDigits: 0 })}`;
}

export default async function BookkeepingPage() {
  const [sales, summary] = await Promise.all([
    SalesRepository.getRecentSales(100),
    SalesRepository.getSalesSummary(),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-slate-900">Bookkeeping</h2>
        <p className="text-slate-500">Complete sales ledger — the source of financial truth.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card variant="soft" className="border-emerald-100 bg-emerald-50/50">
          <CardContent className="pt-6">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">Total Revenue</p>
            <p className="text-2xl font-extrabold text-emerald-800 mt-1">{fmt(summary.total_revenue)}</p>
          </CardContent>
        </Card>
        <Card variant="soft" className="border-blue-100 bg-blue-50/50">
          <CardContent className="pt-6">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600">VAT (16%)</p>
            <p className="text-2xl font-extrabold text-blue-800 mt-1">{fmt(summary.total_revenue * 0.16)}</p>
          </CardContent>
        </Card>
        <Card variant="soft">
          <CardContent className="pt-6">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Units Sold</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{summary.total_units_sold}</p>
          </CardContent>
        </Card>
        <Card variant="soft">
          <CardContent className="pt-6">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Transactions</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{summary.sale_count}</p>
          </CardContent>
        </Card>
      </div>

      <Card variant="soft">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Sales Ledger</CardTitle>
        </CardHeader>
        <CardContent>
          {sales.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <p className="text-2xl mb-2">🧾</p>
              <p className="font-semibold text-slate-700">No sales recorded</p>
              <p className="text-sm text-slate-400 mt-1">Complete a sale via the POS to see transactions here.</p>
            </div>
          ) : (
            <SalesLedger sales={sales} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
