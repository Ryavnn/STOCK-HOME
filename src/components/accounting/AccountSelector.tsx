'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function AccountSelector({ accounts, currentAccountId }: { accounts: { id: string, name: string }[], currentAccountId?: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  return (
    <div className="w-[300px]">
      <Select 
        value={currentAccountId} 
        onValueChange={(val) => {
          const params = new URLSearchParams(searchParams.toString());
          params.set('account_id', val);
          router.push(`?${params.toString()}`);
        }}
      >
        <SelectTrigger className="bg-white border-slate-200 text-slate-900">
          <SelectValue placeholder="Select an account to view ledger" />
        </SelectTrigger>
        <SelectContent>
          {accounts.map(acc => (
            <SelectItem key={acc.id} value={acc.id}>{acc.name}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
