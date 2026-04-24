import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getProfitAndLoss } from '@/actions/accountingActions';

export default async function ProfitAndLossPage({
  searchParams,
}: {
  searchParams: { start?: string; end?: string };
}) {
  const today = new Date();
  const firstDay = searchParams.start || new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
  const lastDay = searchParams.end || new Date(today.getFullYear(), today.getMonth() + 1, 0).toISOString().split('T')[0];

  const pl = await getProfitAndLoss(firstDay, lastDay);

  const formatKes = (cents: number) => `KES ${(cents / 100).toLocaleString()}`;

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Profit & Loss Statement</h1>
        <p className="text-muted-foreground">For the period {firstDay} to {lastDay}</p>
      </div>


      <Card className="bg-slate-50 border-slate-200 shadow-none">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-slate-900">Statement of Profit & Loss</CardTitle>
          <p className="text-sm text-slate-500 italic">For period: {firstDay} to {lastDay}</p>
        </CardHeader>
        <CardContent className="space-y-8">
          {/* Revenue */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-900 border-b pb-2 flex justify-between items-center">
              <span>Revenue</span>
              <span className="text-blue-600">{formatKes(pl.totalRevenue)}</span>
            </h3>
            <div className="space-y-2 px-4 text-slate-700">
              {pl.revenue.map((item: any) => (
                <div key={item.name} className="flex justify-between items-center text-sm">
                  <span>{item.name}</span>
                  <span className="font-medium text-slate-900">{formatKes(item.amount)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Expenses */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-900 border-b pb-2 flex justify-between items-center">
              <span>Expenses</span>
              <span className="text-red-600">({formatKes(pl.totalExpenses)})</span>
            </h3>
            <div className="space-y-2 px-4 text-slate-700">
              {pl.expenses.map((item: any) => (
                <div key={item.name} className="flex justify-between items-center text-sm">
                  <span>{item.name}</span>
                  <span className="font-medium text-slate-900">{formatKes(item.amount)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Net Profit */}
          <div className="pt-6 border-t-2 border-slate-900">
            <div className="flex justify-between items-center text-xl font-black uppercase tracking-tight">
              <span className="text-slate-900">Net Profit / (Loss)</span>
              <span className={pl.netProfit >= 0 ? 'text-emerald-600' : 'text-red-600'}>
                {formatKes(pl.netProfit)}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
