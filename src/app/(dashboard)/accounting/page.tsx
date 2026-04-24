import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getProfitAndLoss, getBalanceSheet, getProfitAndLossTrend } from '@/actions/accountingActions';
import TrendChart from './TrendChart';
import { DollarSign, TrendingUp, TrendingDown, Wallet, Briefcase, CreditCard } from 'lucide-react';

export default async function AccountingDashboard() {
  const today = new Date();
  
  // Current month date boundaries
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
  const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0).toISOString().split('T')[0];
  const asOfDate = today.toISOString().split('T')[0];

  // 30 days ago
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const thirtyDaysAgoStr = thirtyDaysAgo.toISOString().split('T')[0];

  const pl = await getProfitAndLoss(firstDay, lastDay);
  const bs = await getBalanceSheet(asOfDate);
  const trend = await getProfitAndLossTrend(thirtyDaysAgoStr, asOfDate);

  const formatKes = (cents: number) => `KES ${(cents / 100).toLocaleString()}`;

  // Find specific metrics from Balance Sheet
  const cashPositions = bs.assets.filter(a => a.name.includes('Cash')).reduce((sum, a) => sum + a.amount, 0);
  const receivables = bs.assets.find(a => a.name === 'Accounts Receivable')?.amount || 0;
  const payables = bs.liabilities.find(a => a.name === 'Accounts Payable')?.amount || 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Accounting Dashboard</h1>
        <p className="text-muted-foreground">Financial overview and tracking.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card className="bg-slate-50 border-slate-200 shadow-none">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-slate-900">Net Profit (Current MTD)</CardTitle>
            <DollarSign className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold tracking-tight ${pl.netProfit < 0 ? 'text-red-600' : 'text-slate-900'}`}>
              {formatKes(pl.netProfit)}
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-slate-50 border-slate-200 shadow-none">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-slate-900">Total Revenue (MTD)</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tracking-tight text-slate-900">{formatKes(pl.totalRevenue)}</div>
          </CardContent>
        </Card>

        <Card className="bg-slate-50 border-slate-200 shadow-none">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-slate-900">Total Expenses (MTD)</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tracking-tight text-slate-900">{formatKes(pl.totalExpenses)}</div>
          </CardContent>
        </Card>

        <Card className="bg-slate-50 border-slate-200 shadow-none">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-slate-900">Cash Position</CardTitle>
            <Wallet className="h-4 w-4 text-slate-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tracking-tight text-slate-900">{formatKes(cashPositions)}</div>
          </CardContent>
        </Card>

        <Card className="bg-slate-50 border-slate-200 shadow-none">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-slate-900">Receivables Outstanding</CardTitle>
            <Briefcase className="h-4 w-4 text-slate-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tracking-tight text-slate-900">{formatKes(receivables)}</div>
          </CardContent>
        </Card>

        <Card className="bg-slate-50 border-slate-200 shadow-none">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-slate-900">Payables Outstanding</CardTitle>
            <CreditCard className="h-4 w-4 text-slate-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tracking-tight text-slate-900">{formatKes(payables)}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-7">
         <Card className="col-span-7 bg-slate-50 border-slate-200 shadow-none">
           <CardHeader>
             <CardTitle>30-Day Financial Trend</CardTitle>
           </CardHeader>
           <CardContent>
             <TrendChart data={trend} />
           </CardContent>
         </Card>
      </div>
    </div>
  );
}
