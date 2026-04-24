import { SalesRepository, getAvailableStock } from '@/repositories/salesRepository';
import { MetricCard } from '@/components/dashboard/metric-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export const revalidate = 30;

function fmt(n: number) {
  return `KES ${n.toLocaleString('en-KE', { maximumFractionDigits: 0 })}`;
}

export default async function DashboardPage() {
  const [summary, recentSales, stock] = await Promise.all([
    SalesRepository.getSalesSummary(),
    SalesRepository.getRecentSales(5),
    getAvailableStock(),
  ]);

  const kpiCards = [
    { title: 'Total Revenue', value: fmt(summary.total_revenue), description: 'from all sales' },
    { title: 'Units Sold', value: String(summary.total_units_sold), description: 'total quantity' },
    { title: 'Total Transactions', value: String(summary.sale_count), description: 'completed sales' },
    { title: 'Stock Items', value: String(stock.length), description: 'in inventory' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-slate-900">Dashboard</h2>
        <p className="text-slate-500">Live POS business overview.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((card) => (
          <MetricCard key={card.title} {...card} />
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Recent Sales */}
        <Card variant="soft">
          <CardHeader>
            <CardTitle className="text-lg font-bold text-slate-900">Recent Sales</CardTitle>
          </CardHeader>
          <CardContent>
            {recentSales.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <p className="text-2xl mb-2">🛒</p>
                <p className="font-semibold text-slate-700">No sales yet</p>
                <p className="text-sm text-slate-400 mt-1">Head to the POS to record your first sale.</p>
                <a href="/deals" className="mt-4 text-sm font-semibold text-slate-900 underline">Open POS →</a>
              </div>
            ) : (
              <div className="divide-y">
                {recentSales.map((sale) => (
                  <div key={sale.id} className="flex items-center justify-between py-3">
                    <div>
                      <p className="font-medium text-slate-900 text-sm">{sale.item_name}</p>
                      <p className="text-xs text-slate-400">
                        {sale.customer_name ?? 'Walk-in'} · {sale.payment_method} · qty {sale.quantity_sold}
                      </p>
                    </div>
                    <span className="font-mono font-bold text-emerald-700 text-sm">
                      {fmt(sale.total_price)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Stock Snapshot */}
        <Card variant="soft">
          <CardHeader>
            <CardTitle className="text-lg font-bold text-slate-900">Inventory Snapshot</CardTitle>
          </CardHeader>
          <CardContent>
            {stock.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <p className="text-2xl mb-2">📦</p>
                <p className="font-semibold text-slate-700">No stock ingested</p>
                <p className="text-sm text-slate-400 mt-1">Use the AI Ingestor to add laptop stock.</p>
                <a href="/ingest" className="mt-4 text-sm font-semibold text-slate-900 underline">Go to Ingestor →</a>
              </div>
            ) : (
              <div className="divide-y">
                {stock.slice(0, 6).map((item) => (
                  <div key={item.catalogue_id} className="flex items-center justify-between py-3">
                    <div>
                      <p className="font-medium text-slate-900 text-sm">{item.canonical_name}</p>
                      <p className="text-xs text-slate-400 italic">
                        {item.category} · {item.total_quantity} in stock
                      </p>
                    </div>
                    <span className="font-mono font-bold text-slate-700 text-sm">
                      {item.selling_price ? fmt(Number(item.selling_price)) : '—'}
                    </span>
                  </div>
                ))}
              </div>

            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
