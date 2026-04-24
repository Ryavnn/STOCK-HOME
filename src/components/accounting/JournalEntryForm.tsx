'use client';

import { useState, useEffect, useTransition } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { postJournalEntry } from '@/actions/accountingActions';
import { PlusCircle, Trash2 } from 'lucide-react';
import { getSupabaseClient } from '@/lib/supabase';

const journalSchema = z.object({
  date: z.string(),
  description: z.string().min(3),
  reference: z.string().optional(),
  lines: z.array(z.object({
    account_id: z.string(),
    debit: z.number().min(0),
    credit: z.number().min(0),
  })).refine(lines => {
    const totalDebit = lines.reduce((sum, line) => sum + line.debit, 0);
    const totalCredit = lines.reduce((sum, line) => sum + line.credit, 0);
    return totalDebit === totalCredit && totalDebit > 0;
  }, { message: 'Debits must equal credits and must be greater than 0.' })
});

type FormValues = z.infer<typeof journalSchema>;

export function JournalEntryForm() {
  const [isPending, startTransition] = useTransition();
  const [accounts, setAccounts] = useState<{id: string, name: string}[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadAccounts() {
      const supabase = getSupabaseClient();
      const { data } = await supabase.from('accounts').select('id, name');
      if (data) setAccounts(data);
    }
    loadAccounts();
  }, []);

  const form = useForm<FormValues>({
    resolver: zodResolver(journalSchema),
    defaultValues: {
      date: new Date().toISOString().split('T')[0],
      description: '',
      reference: '',
      lines: [
        { account_id: '', debit: 0, credit: 0 },
        { account_id: '', debit: 0, credit: 0 },
      ]
    }
  });

  const { fields, append, remove } = useFieldArray({
    name: "lines",
    control: form.control,
  });

  const totalDebit = form.watch('lines').reduce((sum, line) => sum + (Number(line.debit) || 0), 0);
  const totalCredit = form.watch('lines').reduce((sum, line) => sum + (Number(line.credit) || 0), 0);
  const isBalanced = totalDebit === totalCredit;

  function onSubmit(data: FormValues) {
    setError(null);
    startTransition(async () => {
      try {
        // Convert KES to cents before sending to the server action
        const payload = {
          ...data,
          lines: data.lines.map(line => ({
            account_id: line.account_id,
            debit: Math.round(line.debit * 100),
            credit: Math.round(line.credit * 100)
          }))
        };
        await postJournalEntry(payload);
        form.reset({
          ...data,
          description: '',
          reference: '',
          lines: [
            { account_id: '', debit: 0, credit: 0 },
            { account_id: '', debit: 0, credit: 0 },
          ]
        });
      } catch (err: any) {
        setError(err.message || 'Failed to post journal entry');
      }
    });
  }

  return (
    <Card className="bg-slate-50 border-slate-200 shadow-none">
      <CardHeader>
        <CardTitle className="text-xl font-bold text-slate-900">Post Manual Journal Entry</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-3 gap-4 text-slate-900">
            <div className="space-y-2">
              <Label className="text-slate-700 font-semibold">Date</Label>
              <Input type="date" className="bg-white border-slate-200" {...form.register('date')} />
            </div>
            <div className="space-y-2 col-span-2">
              <Label className="text-slate-700 font-semibold">Description</Label>
              <Input placeholder="E.g., Initial investment" className="bg-white border-slate-200" {...form.register('description')} />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-700 font-semibold">Reference (Optional)</Label>
              <Input placeholder="E.g., DEP-001" className="bg-white border-slate-200" {...form.register('reference')} />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center border-b pb-2">
              <Label className="text-slate-900 font-bold">Journal Lines</Label>
              <Button type="button" variant="outline" size="sm" className="bg-white border-slate-200 hover:bg-slate-100" onClick={() => append({ account_id: '', debit: 0, credit: 0 })}>
                <PlusCircle className="h-4 w-4 mr-2" /> Add Line
              </Button>
            </div>
            
            {fields.map((field, index) => (
              <div key={field.id} className="flex items-end gap-4 p-3 rounded-lg border border-slate-100 bg-white/50">
                <div className="space-y-2 flex-1">
                  <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Account</Label>
                  <Select 
                    onValueChange={(val) => form.setValue(`lines.${index}.account_id`, val)}
                    defaultValue={field.account_id}
                  >
                    <SelectTrigger className="bg-white border-slate-200">
                      <SelectValue placeholder="Select account" />
                    </SelectTrigger>
                    <SelectContent>
                      {accounts.map(acc => (
                        <SelectItem key={acc.id} value={acc.id}>{acc.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 w-32">
                  <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Debit (KES)</Label>
                  <Input 
                    type="number" 
                    step="0.01" 
                    min="0"
                    className="bg-white border-slate-200"
                    {...form.register(`lines.${index}.debit`, { valueAsNumber: true })} 
                  />
                </div>
                <div className="space-y-2 w-32">
                  <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Credit (KES)</Label>
                  <Input 
                    type="number" 
                    step="0.01" 
                    min="0"
                    className="bg-white border-slate-200"
                    {...form.register(`lines.${index}.credit`, { valueAsNumber: true })} 
                  />
                </div>
                <Button type="button" variant="ghost" size="icon" className="text-slate-400 hover:text-red-500 hover:bg-red-50" onClick={() => remove(index)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>

          <div className="flex justify-between items-center pt-4 border-t border-slate-200">
            <div className="flex gap-8 text-sm text-slate-700">
              <div>Total Debit: <span className="font-bold text-slate-900">KES {totalDebit.toLocaleString()}</span></div>
              <div>Total Credit: <span className="font-bold text-slate-900">KES {totalCredit.toLocaleString()}</span></div>
              {!isBalanced && <div className="text-red-600 font-bold bg-red-50 px-2 py-1 rounded border border-red-100">Out of balance by KES {Math.abs(totalDebit - totalCredit).toLocaleString()}</div>}
            </div>
            <div className="flex items-center gap-4">
              {error && <div className="text-red-600 text-sm font-medium">{error}</div>}
              <Button type="submit" className="bg-slate-900 text-white hover:bg-slate-800" disabled={!isBalanced || isPending}>
                {isPending ? 'Posting...' : 'Post Journal Entry'}
              </Button>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
