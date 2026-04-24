import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getAccountLedger } from '@/actions/accountingActions';
import AccountSelector from '@/components/accounting/AccountSelector';
import { getSupabaseClient } from '@/lib/supabase';

export default async function LedgerPage({
  searchParams,
}: {
  searchParams: { account_id?: string; start?: string; end?: string };
}) {
  const supabase = getSupabaseClient();
  const { data: accounts } = await supabase.from('accounts').select('id, name').order('name');
  
  const accountId = searchParams.account_id || accounts?.[0]?.id;
  const ledger = accountId ? await getAccountLedger(accountId, searchParams.start, searchParams.end) : [];

  const formatKes = (cents: number) => `KES ${(cents / 100).toLocaleString()}`;

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Account Ledger</h1>
        <p className="text-muted-foreground">View detailed transactions for a specific account.</p>
      </div>

      <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-lg border border-slate-200 shadow-none">
        <span className="text-sm font-semibold text-slate-700">Select Account:</span>
        <AccountSelector accounts={accounts || []} currentAccountId={accountId} />
      </div>

      <Card className="bg-slate-50 border-slate-200 shadow-none">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-slate-900">Transactions History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table className="min-w-[700px]">
              <TableHeader className="bg-slate-100/50">
                <TableRow>
                  <TableHead className="text-slate-700 font-bold">Date</TableHead>
                  <TableHead className="text-slate-700 font-bold">Description</TableHead>
                  <TableHead className="text-slate-700 font-bold">Reference</TableHead>
                  <TableHead className="text-right text-slate-700 font-bold">Debit</TableHead>
                  <TableHead className="text-right text-slate-700 font-bold">Credit</TableHead>
                  <TableHead className="text-right text-slate-700 font-bold">Running Balance</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="bg-white/50">
                {ledger.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-slate-500 h-24 italic">
                      No transactions found for this account.
                    </TableCell>
                  </TableRow>
                ) : (
                  ledger.map((line: any) => (
                    <TableRow key={line.id} className="hover:bg-slate-50 transition-colors">
                      <TableCell className="whitespace-nowrap text-slate-700">{line.date}</TableCell>
                      <TableCell className="text-slate-900">{line.description}</TableCell>
                      <TableCell className="text-slate-500 font-mono text-xs">{line.reference}</TableCell>
                      <TableCell className="text-right text-slate-700">{line.debit > 0 ? formatKes(line.debit) : '-'}</TableCell>
                      <TableCell className="text-right text-slate-700">{line.credit > 0 ? formatKes(line.credit) : '-'}</TableCell>
                      <TableCell className="text-right font-bold text-slate-900">{formatKes(line.balance)}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
