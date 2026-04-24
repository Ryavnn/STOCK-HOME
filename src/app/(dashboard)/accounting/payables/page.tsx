import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getSupabaseClient } from '@/lib/supabase';
import { CheckCircle, Clock } from 'lucide-react';

export default async function PayablesPage() {
  const supabase = getSupabaseClient();
  const { data: payables } = await supabase
    .from('payables')
    .select('id, supplier_name, amount, due_date, status, created_at')
    .order('created_at', { ascending: false });

  const formatKes = (cents: number) => `KES ${(cents / 100).toLocaleString()}`;

  const totalPending = payables?.filter(p => p.status === 'pending').reduce((sum, p) => sum + p.amount, 0) || 0;

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Accounts Payable</h1>
        <p className="text-muted-foreground">Track outstanding supplier bills and expenses.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Pending</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{formatKes(totalPending)}</div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-slate-50 border-slate-200 shadow-none">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-slate-900">Outstanding Payables</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table className="min-w-[600px]">
              <TableHeader className="bg-slate-100/50">
                <TableRow>
                  <TableHead className="text-slate-700 font-bold">Date</TableHead>
                  <TableHead className="text-slate-700 font-bold">Supplier</TableHead>
                  <TableHead className="text-slate-700 font-bold">Due Date</TableHead>
                  <TableHead className="text-slate-700 font-bold">Status</TableHead>
                  <TableHead className="text-right text-slate-700 font-bold">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="bg-white/50">
                {payables?.map((item: any) => (
                  <TableRow key={item.id} className="hover:bg-slate-50 transition-colors">
                    <TableCell className="text-slate-700">{new Date(item.created_at).toLocaleDateString()}</TableCell>
                    <TableCell className="font-medium text-slate-900">{item.supplier_name}</TableCell>
                    <TableCell className="text-slate-700">{item.due_date || 'N/A'}</TableCell>
                    <TableCell>
                      {item.status === 'paid' ? (
                        <span className="flex items-center text-emerald-600 text-sm font-medium">
                          <CheckCircle className="h-4 w-4 mr-1" /> Paid
                        </span>
                      ) : (
                        <span className="flex items-center text-red-600 text-sm font-medium">
                          <Clock className="h-4 w-4 mr-1" /> Pending
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-right font-bold text-slate-900">{formatKes(item.amount)}</TableCell>
                  </TableRow>
                ))}
                {(!payables || payables.length === 0) && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                      No payables found.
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
