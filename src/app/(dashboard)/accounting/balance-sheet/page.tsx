import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getBalanceSheet } from '@/actions/accountingActions';

export default async function BalanceSheetPage({
  searchParams,
}: {
  searchParams: { asOf?: string };
}) {
  const asOfDate = searchParams.asOf || new Date().toISOString().split('T')[0];
  const bs = await getBalanceSheet(asOfDate);

  const formatKes = (cents: number) => `KES ${(cents / 100).toLocaleString()}`;

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Balance Sheet</h1>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-6">
          <Card className="bg-slate-50 border-slate-200 shadow-none">
            <CardHeader>
              <CardTitle className="text-xl font-bold text-slate-900">Balance Sheet</CardTitle>
              <p className="text-sm text-slate-500 italic">As of {asOfDate}</p>
            </CardHeader>
            <CardContent className="space-y-12">
              {/* Assets */}
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-slate-900 border-b pb-2 flex justify-between items-center">
                  <span>Assets</span>
                  <span className="text-emerald-600">{formatKes(bs.totalAssets)}</span>
                </h3>
                <div className="space-y-2 px-4 text-slate-700">
                  {bs.assets.map((item: any) => (
                    <div key={item.name} className="flex justify-between items-center text-sm">
                      <span>{item.name}</span>
                      <span className="font-medium text-slate-900">{formatKes(item.amount)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                {/* Liabilities */}
                <div className="space-y-4">
                  <h3 className="text-lg font-bold text-slate-900 border-b pb-2 flex justify-between items-center">
                    <span>Liabilities</span>
                    <span className="text-slate-900">{formatKes(bs.totalLiabilities)}</span>
                  </h3>
                  <div className="space-y-2 px-4 text-slate-700">
                    {bs.liabilities.map((item: any) => (
                      <div key={item.name} className="flex justify-between items-center text-sm">
                        <span>{item.name}</span>
                        <span className="font-medium text-slate-900">{formatKes(item.amount)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Equity */}
                <div className="space-y-4">
                  <h3 className="text-lg font-bold text-slate-900 border-b pb-2 flex justify-between items-center">
                    <span>Equity</span>
                    <span className="text-slate-900">{formatKes(bs.totalEquity)}</span>
                  </h3>
                  <div className="space-y-2 px-4 text-slate-700">
                    {bs.equity.map((item: any) => (
                      <div key={item.name} className="flex justify-between items-center text-sm">
                        <span>{item.name}</span>
                        <span className="font-medium text-slate-900">{formatKes(item.amount)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Footer Validation */}
              <div className="pt-8 border-t-2 border-slate-900 grid grid-cols-2 gap-8">
                <div>
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-widest">Total Assets</div>
                  <div className="text-2xl font-black text-slate-900">{formatKes(bs.totalAssets)}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-widest">Total Liabilities & Equity</div>
                  <div className="text-2xl font-black text-slate-900">{formatKes(bs.totalLiabilities + bs.totalEquity)}</div>
                </div>
              </div>

              {Math.abs(bs.totalAssets - (bs.totalLiabilities + bs.totalEquity)) > 1 && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-center font-bold">
                  Warning: Balance Sheet is out of balance by {formatKes(Math.abs(bs.totalAssets - (bs.totalLiabilities + bs.totalEquity)))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
