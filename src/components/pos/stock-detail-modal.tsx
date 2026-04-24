'use client'

import { useState } from 'react'
import type { POSInventory } from '@/types/database'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'

interface Props {
  item: POSInventory
  onClose: () => void
}

function parseSpecs(item: POSInventory): Record<string, string> {
  const specs: Record<string, string> = {}
  const raw = item.specs

  if (raw && typeof raw === 'string') {
    const parts = raw.split(',').map((s: string) => s.trim())
    parts.forEach((part: string) => {
      if (/GB RAM|RAM/i.test(part)) specs['Memory'] = part
      else if (/GB|TB|SSD|HDD/i.test(part)) specs['Storage'] = part
      else if (/Intel|AMD|Apple M|Ryzen|Core i/i.test(part)) specs['Processor'] = part
      else if (/GHz/i.test(part)) specs['Clock Speed'] = part
      else if (/inch|"/i.test(part)) specs['Display'] = part
      else if (part) specs[`Spec`] = part
    })
  } else if (raw && typeof raw === 'object') {
    Object.entries(raw).forEach(([key, val]) => {
      specs[key.charAt(0).toUpperCase() + key.slice(1)] = String(val)
    })
  }

  specs['Stock Available'] = `${item.total_quantity} units`
  specs['Min Wholesale'] = `KES ${item.min_wholesale_price.toLocaleString()}`

  return specs
}


export function StockDetailModal({ item, onClose }: Props) {
  const router = useRouter()
  const [pricingMode, setPricingMode] = useState<'auto_tiered' | 'manual'>(item.pricing_mode)
  const [manualPrice, setManualPrice] = useState(item.selling_price)
  const [isSaving, setIsSaving] = useState(false)
  
  const specs = parseSpecs(item)
  const displayPrice = pricingMode === 'manual' ? manualPrice : item.selling_price

  const handleSell = () => {
    onClose()
    router.push(
      `/deals/new?id=${item.catalogue_id}&name=${encodeURIComponent(item.canonical_name)}&price=${displayPrice}`
    )
  }

  const handleSavePriceSettings = async () => {
    setIsSaving(true)
    try {
      const response = await fetch(`/api/catalogue/${item.catalogue_id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pricing_mode: pricingMode,
          selling_price: pricingMode === 'manual' ? manualPrice : undefined
        })
      })

      if (!response.ok) throw new Error('Failed to update pricing')
      
      // Refresh to get updated calculation if auto
      router.refresh()
      onClose()
    } catch (err) {
      console.error(err)
      alert('Failed to save pricing settings')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="relative w-full max-w-4xl bg-white rounded-2xl shadow-xl shadow-slate-900/10 border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>

        <div className="flex flex-col lg:flex-row flex-1 overflow-y-auto lg:overflow-hidden">
          {/* Left Side: Product Info */}
          <div className="flex-1 lg:overflow-y-auto bg-slate-50">
            {/* Header */}
            <div className="bg-slate-900 px-6 py-8 sm:px-10 sm:py-12 text-white">
               <div className="flex items-center gap-2 mb-4">
                 <span className="px-2 py-1 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase tracking-widest border border-emerald-500/30">
                   {item.category}
                 </span>
               </div>
               <h2 className="text-3xl font-black leading-tight text-white mb-2">
                  {item.canonical_name}
               </h2>
               <div className="flex items-baseline gap-4 mt-8">
                 <span className="text-5xl font-black tracking-tighter text-white font-mono">
                    KES {displayPrice.toLocaleString('en-KE')}
                 </span>
                 <span className="text-slate-500 font-bold text-sm">per unit</span>
               </div>
            </div>

            {/* Content */}
            <div className="p-6 sm:p-10 space-y-10">
              <section>
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-6 flex items-center gap-2">
                  <span className="h-1 w-4 bg-slate-900 rounded-full"></span>
                  Product Specifications
                </h3>
                <dl className="grid grid-cols-2 gap-x-8 gap-y-6">
                  {Object.entries(specs).map(([key, val]) => (
                    <div key={key} className="space-y-1">
                      <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{key}</dt>
                      <dd className="text-base font-bold text-slate-900">
                        {val}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>

              <div className="p-6 bg-slate-900 rounded-2xl flex gap-4 items-center">
                 <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-xl">📦</div>
                 <div>
                    <p className="text-white font-bold text-sm">Aggregated Inventory</p>
                    <p className="text-slate-400 text-xs">Pricing is managed at the catalogue level, affecting all {item.total_quantity} units.</p>
                 </div>
              </div>
            </div>
          </div>

          {/* Right Side: Pricing Controls */}
          <div className="w-full lg:w-[380px] lg:border-l border-t lg:border-t-0 border-slate-100 p-6 sm:p-10 bg-slate-50/30 flex flex-col justify-between shrink-0">
            <div className="space-y-8">
              <div>
                <h3 className="text-xl font-black text-slate-900 mb-2">Pricing Controls</h3>
                <p className="text-slate-500 text-sm font-medium leading-relaxed">
                  Choose how this item's price is determined.
                </p>
              </div>

              <div className="space-y-3">
                <button
                  onClick={() => setPricingMode('auto_tiered')}
                  className={`w-full p-4 rounded-2xl border-2 text-left transition-all ${
                    pricingMode === 'auto_tiered' 
                      ? 'border-slate-900 bg-slate-900 text-white shadow-xl shadow-slate-900/10' 
                      : 'border-slate-100 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-black uppercase tracking-wider text-[10px]">Auto Tiered</span>
                    {pricingMode === 'auto_tiered' && <span className="text-emerald-400">●</span>}
                  </div>
                  <p className={`text-xs font-bold leading-relaxed ${pricingMode === 'auto_tiered' ? 'text-slate-400' : 'text-slate-500'}`}>
                    Use global margin brackets based on wholesale price.
                  </p>
                </button>

                <button
                  onClick={() => setPricingMode('manual')}
                  className={`w-full p-4 rounded-2xl border-2 text-left transition-all ${
                    pricingMode === 'manual' 
                      ? 'border-slate-900 bg-slate-900 text-white shadow-xl shadow-slate-900/10' 
                      : 'border-slate-100 hover:border-slate-300'
                  }`}
                >
                   <div className="flex items-center justify-between mb-1">
                    <span className="font-black uppercase tracking-wider text-[10px]">Manual Override</span>
                    {pricingMode === 'manual' && <span className="text-emerald-400">●</span>}
                  </div>
                  <p className={`text-xs font-bold leading-relaxed ${pricingMode === 'manual' ? 'text-slate-400' : 'text-slate-500'}`}>
                    Set a fixed selling price manually.
                  </p>
                </button>
              </div>

              {pricingMode === 'manual' && (
                <div className="animate-in slide-in-from-top-4 duration-300 space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-1">Fixed Selling Price (KES)</label>
                  <input
                    type="number"
                    value={manualPrice}
                    onChange={(e) => setManualPrice(Number(e.target.value))}
                    className="w-full h-14 rounded-2xl border-2 border-slate-100 bg-slate-50 px-5 text-lg font-black text-slate-900 focus:outline-none focus:border-slate-900 focus:bg-white transition-all"
                  />
                  <div className="px-1 flex justify-between text-[10px] font-bold">
                    <span className="text-slate-400">Net Margin:</span>
                    <span className="text-emerald-600">KES {(manualPrice - item.min_wholesale_price).toLocaleString()}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-4 pt-8">
               {(pricingMode !== item.pricing_mode || (pricingMode === 'manual' && manualPrice !== item.selling_price)) && (
                 <Button
                    onClick={handleSavePriceSettings}
                    disabled={isSaving}
                    className="w-full h-14 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm uppercase tracking-wider transition-all"
                 >
                   {isSaving ? 'Saving...' : 'Apply Price Changes'}
                 </Button>
               )}
               
               <Button
                  onClick={handleSell}
                  className="w-full h-14 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-black text-sm uppercase tracking-wider transition-all"
               >
                 Create Sale Deal →
               </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
