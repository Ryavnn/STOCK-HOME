'use client'

import React, { useState } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { Sale } from '@/types/database'
import { Receipt } from '@/components/pos/receipt'

interface Props {
  sales: Sale[]
}

export function SalesLedger({ sales }: Props) {
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null)

  return (
    <>
      <div className="overflow-x-auto">
        <Table className="min-w-[700px]">
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Item</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead>Payment</TableHead>
            <TableHead className="text-center">Qty</TableHead>
            <TableHead className="text-right">Total</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sales.map((sale) => (
            <TableRow 
              key={sale.id} 
              className="cursor-pointer hover:bg-slate-50 transition-colors group"
              onClick={() => setSelectedSale(sale)}
            >
              <TableCell className="text-slate-500 text-sm">
                {new Date(sale.created_at).toLocaleDateString('en-KE')}
              </TableCell>
              <TableCell>
                <p className="font-semibold text-slate-900 text-sm group-hover:text-slate-700">{sale.item_name}</p>
                <p className="text-[10px] text-slate-400 font-mono opacity-0 group-hover:opacity-100 transition-opacity">
                  {sale.id.slice(0, 8)}
                </p>
              </TableCell>
              <TableCell className="text-slate-600 text-sm">{sale.customer_name ?? 'Walk-in'}</TableCell>
              <TableCell>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 capitalize">
                  {sale.payment_method}
                </span>
              </TableCell>
              <TableCell className="text-center font-mono text-sm">{sale.quantity_sold}</TableCell>
              <TableCell className="text-right font-mono font-bold text-emerald-700 text-sm">
                KES {sale.total_price.toLocaleString()}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      </div>

      {selectedSale && (
        <Receipt 
          sale={selectedSale} 
          onClose={() => setSelectedSale(null)} 
        />
      )}
    </>
  )
}
