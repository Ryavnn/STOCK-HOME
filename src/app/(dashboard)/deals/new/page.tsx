'use client'

import { useState, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Receipt } from '@/components/pos/receipt'
import type { Sale } from '@/types/database'

export default function NewSalePage() {
  const params = useSearchParams()
  const router = useRouter()

  const [itemId, setItemId] = useState(params.get('id') ?? '')
  const [itemName, setItemName] = useState(params.get('name') ?? '')
  const [unitPrice, setUnitPrice] = useState(Number(params.get('price') ?? 0))
  const [quantity, setQuantity] = useState(1)
  const [customerName, setCustomerName] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [completedSale, setCompletedSale] = useState<Sale | null>(null)

  const total = quantity * unitPrice

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stock_record_id: itemId || undefined,
          canonical_item_id: itemName,
          item_name: itemName,
          quantity_sold: quantity,
          unit_price: unitPrice,
          customer_name: customerName || undefined,
          payment_method: paymentMethod,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error ?? 'Sale failed')
      }

      setCompletedSale(data.sale)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCloseReceipt = () => {
    router.push('/deals')
    router.refresh()
  }

  return (
    <div className="mx-auto max-w-lg space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-slate-900">Record Sale</h2>
        <p className="text-slate-500">Confirm sale details and complete the transaction.</p>
      </div>

      <Card variant="soft" className="border-slate-200">
        <CardHeader>
          <CardTitle className="text-lg font-bold text-slate-900">Sale Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Item</label>
              <input
                className="w-full rounded-md border border-slate-200 p-3 text-sm font-mono bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                placeholder="e.g. MacBook Pro 14"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Unit Price (KES)</label>
                <input
                  type="number"
                  className="w-full rounded-md border border-slate-200 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                  value={unitPrice}
                  onChange={(e) => setUnitPrice(Number(e.target.value))}
                  min={0}
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Quantity</label>
                <input
                  type="number"
                  className="w-full rounded-md border border-slate-200 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  min={1}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Customer Name (optional)</label>
              <input
                className="w-full rounded-md border border-slate-200 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Walk-in customer"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Payment Method</label>
              <select
                className="w-full rounded-xl border border-slate-200 p-3 text-sm font-bold bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <option value="cash">Cash</option>
                <option value="mpesa">M-Pesa</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="card">Card</option>
              </select>
            </div>

            {/* Total Preview */}
            <div className="rounded-xl bg-slate-900 p-6 text-center shadow-lg shadow-slate-900/10">
              <p className="text-[10px] text-slate-400 uppercase tracking-[0.2em] font-black">Total Amount Due</p>
              <p className="text-3xl font-black text-white mt-1 font-mono">
                KES {total.toLocaleString()}
              </p>
              <p className="text-[10px] text-slate-500 mt-1 font-bold uppercase">{quantity} units × KES {unitPrice.toLocaleString()}</p>
            </div>

            {error && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                {error}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Button type="button" variant="outline" className="flex-1" onClick={() => router.back()}>
                Cancel
              </Button>
              <Button type="submit" className="flex-1 bg-slate-900 text-white hover:bg-slate-800" disabled={isLoading}>
                {isLoading ? 'Processing...' : 'Complete Sale ✓'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {completedSale && (
        <Receipt sale={completedSale} onClose={handleCloseReceipt} />
      )}
    </div>
  )
}
