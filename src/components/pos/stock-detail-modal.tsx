'use client'

import { useState } from 'react'
import type { StockRecord } from '@/types/database'
import { useRouter } from 'next/navigation'

interface Props {
  item: StockRecord
  onClose: () => void
}

function parseSpecs(item: StockRecord): Record<string, string> {
  const specs: Record<string, string> = {}
  const raw = (item as any).specs as string | undefined

  // Parse spec string like "256GB, 16GB RAM, Intel i7, Silver"
  if (raw) {
    const parts = raw.split(',').map((s: string) => s.trim())
    parts.forEach((part: string) => {
      if (/GB RAM|RAM/i.test(part)) specs['Memory'] = part
      else if (/GB|TB|SSD|HDD/i.test(part)) specs['Storage'] = part
      else if (/Intel|AMD|Apple M|Ryzen|Core i/i.test(part)) specs['Processor'] = part
      else if (/GHz/i.test(part)) specs['Clock Speed'] = part
      else if (/inch|"/i.test(part)) specs['Display'] = part
      else if (part) specs[`Spec`] = part
    })
    if (Object.keys(specs).length === 0 && raw) specs['Specifications'] = raw
  }

  // Add supplier if available
  if (item.supplier_id) specs['Supplier'] = item.supplier_id
  if (item.quantity) specs['Stock Available'] = `${item.quantity} units`
  if (item.currency) specs['Currency'] = item.currency

  return specs
}

export function StockDetailModal({ item, onClose }: Props) {
  const router = useRouter()
  const [isSupplierBlurred, setIsSupplierBlurred] = useState(true)
  const specs = parseSpecs(item)
  const price = item.price ?? 0
  const currency = item.currency ?? 'KES'

  const handleSell = () => {
    onClose()
    router.push(
      `/deals/new?id=${item.id}&name=${encodeURIComponent(item.canonical_item_id)}&price=${price}`
    )
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[95vh]">

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          {/* Header Band */}
          <div className="bg-slate-900 px-8 pt-8 pb-10 text-white">
            <div className="flex items-start gap-5">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-white/10 text-3xl">
                💻
              </div>
              <div className="min-w-0">
                <button 
                  onClick={() => setIsSupplierBlurred(!isSupplierBlurred)}
                  className="group flex items-center gap-2 mb-1"
                  title="Click to toggle blur (Private Supplier Info)"
                >
                  <p className={`text-xs font-bold uppercase tracking-widest transition-all duration-300 ${isSupplierBlurred ? 'blur-sm select-none opacity-50 text-slate-500' : 'text-slate-400'}`}>
                    {item.supplier_id ?? 'Imported Stock'}
                  </p>
                  <span className="text-[10px] bg-slate-800 text-slate-500 px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                    {isSupplierBlurred ? 'Show' : 'Hide'}
                  </span>
                </button>
                <h2 className="text-2xl font-extrabold leading-tight text-white">
                  {item.canonical_item_id}
                </h2>
                {item.original_item_name !== item.canonical_item_id && (
                  <p className="mt-1 text-sm text-slate-400 italic">{item.original_item_name}</p>
                )}
              </div>
            </div>

            {/* Price */}
            <div className="mt-6 flex items-end gap-3">
              <span className="text-4xl font-black tracking-tight text-white font-mono">
                {currency} {price.toLocaleString('en-KE')}
              </span>
              {item.quantity != null && (
                <span className="mb-1 inline-flex items-center rounded-full bg-emerald-500/20 border border-emerald-400/30 px-3 py-1 text-xs font-bold text-emerald-300">
                  {item.quantity} in stock
                </span>
              )}
            </div>
          </div>

          {/* Specs Grid */}
          <div className="px-8 py-6">
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">
              Product Details
            </h3>

            {Object.keys(specs).length > 0 ? (
              <dl className="grid grid-cols-2 gap-x-8 gap-y-4 sm:grid-cols-3">
                {Object.entries(specs).map(([key, val]) => (
                  <div key={key} className="space-y-0.5">
                    <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">{key}</dt>
                    <dd className={`text-base font-semibold text-slate-900 transition-all duration-300 ${key === 'Supplier' && isSupplierBlurred ? 'blur-sm select-none opacity-50' : ''}`}>
                      {val}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : (
              <div className="rounded-xl border-2 border-dashed border-slate-200 py-8 text-center">
                <p className="text-sm text-slate-400">No additional specifications available.</p>
                <p className="text-xs text-slate-300 mt-1">Ingest a detailed supplier message to populate specs.</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer - Fixed at bottom of modal */}
        <div className="border-t border-slate-100 bg-slate-50 px-8 py-5 flex items-center justify-between gap-4 shrink-0">
          <div className="text-sm text-slate-500">
            Added {new Date(item.created_at).toLocaleDateString('en-KE', {
              day: 'numeric', month: 'long', year: 'numeric'
            })}
          </div>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleSell}
              className="rounded-lg bg-slate-900 px-8 py-2.5 text-sm font-bold text-white hover:bg-slate-700 active:scale-95 transition-all shadow-md shadow-slate-900/20"
            >
              Sell This Item →
            </button>
          </div>
        </div>

      </div>
    </div>
  )
}
