import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getSupabaseClient } from '@/lib/supabase';
import { CheckCircle, Clock } from 'lucide-react';

export default async function ReceivablesPage() {
  const supabase = getSupabaseClient();
  const { data: receivables } = await supabase
    .from('receivables')
    .select('id, customer_name, amount, due_date, status, created_at')
    .order('created_at', { ascending: false });

  const formatKes = (cents: number) => `KES ${(cents / 100).toLocaleString()}`;

  const totalPending = receivables?.filter(r => r.status === 'pending').reduce((sum, r) => sum + r.amount, 0) || 0;

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Accounts Receivable</h1>
        <p className="text-muted-foreground">Track outstanding customer payments.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Pending</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">{formatKes(totalPending)}</div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-slate-50 border-slate-200 shadow-none">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-slate-900">Outstanding Receivables</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table className="min-w-[600px]">
              <TableHeader className="bg-slate-100/50">
                <TableRow>
                  <TableHead className="text-slate-700 font-bold">Date</TableHead>
                  <TableHead className="text-slate-700 font-bold">Customer Reference</TableHead>
                  <TableHead className="text-right text-slate-700 font-bold">Amount</TableHead>
                  <TableHead className="text-center text-slate-700 font-bold">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="bg-white/50">
                {receivables?.map((item: any) => (
                  <TableRow key={item.id} className="hover:bg-slate-50 transition-colors">
                    <TableCell className="text-slate-700">{new Date(item.created_at).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <div className="font-medium text-slate-900">{item.customer_name}</div>
                    </TableCell>
                    <TableCell className="text-right font-bold text-slate-900">{formatKes(item.amount)}</TableCell>
                    <TableCell className="text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${item.status === 'pending' ? 'bg-amber-50 text-amber-700 border border-amber-100' : 'bg-emerald-50 text-emerald-700 border border-emerald-100'}`}>
                        {item.status}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
                {(!receivables || receivables.length === 0) && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-slate-500 h-24 italic">
                      No receivables found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
