'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { 
  LayoutDashboard, 
  BookOpen, 
  ListOrdered, 
  BarChart3, 
  Scale, 
  ArrowUpRight, 
  ArrowDownLeft 
} from 'lucide-react';

const accountingLinks = [
  { name: 'Dashboard', href: '/accounting', icon: LayoutDashboard },
  { name: 'Journal', href: '/accounting/journal', icon: BookOpen },
  { name: 'Ledger', href: '/accounting/ledger', icon: ListOrdered },
  { name: 'Profit & Loss', href: '/accounting/profit-loss', icon: BarChart3 },
  { name: 'Balance Sheet', href: '/accounting/balance-sheet', icon: Scale },
  { name: 'Receivables', href: '/accounting/receivables', icon: ArrowUpRight },
  { name: 'Payables', href: '/accounting/payables', icon: ArrowDownLeft },
];

export function AccountingNav() {
  const pathname = usePathname();

  return (
    <div className="flex flex-wrap gap-2 pb-6 border-b mb-6">
      {accountingLinks.map((link) => {
        const Icon = link.icon;
        const isActive = pathname === link.href;
        
        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors",
              isActive 
                ? "bg-blue-50 text-blue-700 border border-blue-100" 
                : "bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200 shadow-sm"
            )}
          >
            <Icon className="h-4 w-4" />
            {link.name}
          </Link>
        );
      })}
    </div>
  );
}
