'use client'

import { useState } from 'react'
import type { POSInventory } from '@/types/database'
import { StockDetailModal } from '@/components/pos/stock-detail-modal'
import { POSFilterBar } from './pos-filter-bar'


function getDeviceIcon(name?: string) {
  const n = (name || '').toLowerCase()
  if (n.includes('phone') || n.includes('iphone') || n.includes('samsung s')) return '📱'
  if (n.includes('monitor')) return '🖥️'
  if (n.includes('desktop') || n.includes('tower')) return '🏗️'
  if (n.includes('aio') || n.includes('all in one') || n.includes('imac')) return '🖥️'
  return '💻'
}


function StockCard({ item, onSelect }: { item: POSInventory; onSelect: () => void }) {

  return (
    <div
      onClick={onSelect}
      className="group relative rounded-2xl border-2 border-slate-100 bg-white p-6 shadow-sm hover:shadow-xl hover:border-slate-900 transition-all duration-300 cursor-pointer flex flex-col"
    >
      {/* Stock badge */}
      {(item.total_quantity !== undefined) && (
        <span className={`absolute top-4 right-4 rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-tight ${item.total_quantity > 0 ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-rose-50 text-rose-600 border border-rose-100'}`}>
          {item.total_quantity > 0 ? `${item.total_quantity} in stock` : 'Out of Stock'}
        </span>
      )}


      {/* Icon */}
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 text-3xl mb-5 group-hover:scale-110 transition-transform shadow-lg shadow-slate-900/20">
        {getDeviceIcon(item.canonical_name)}
      </div>


      {/* Name */}
      <div className="flex-1">
        <p className="font-black text-slate-900 text-base leading-tight mb-1 group-hover:text-slate-700 transition-colors">
          {item.canonical_name}
        </p>

        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">
          {item.category ?? 'General Stock'}
        </p>

        
        {item.specs && typeof item.specs === 'string' && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {item.specs.split(',').slice(0, 3).map((spec: string, i: number) => (
              <span key={i} className="px-2 py-0.5 rounded-lg bg-slate-50 text-slate-500 text-[10px] font-bold border border-slate-100">
                {spec.trim()}
              </span>
            ))}
          </div>
        )}

      </div>

      {/* Price */}
      <div className="flex items-end justify-between pt-4 border-t border-slate-50">
        <div>
          <p className="text-xs font-black text-slate-300 uppercase tracking-widest mb-0.5">Unit Price</p>
          <p className="text-xl font-black text-slate-900 font-mono">
            {item.selling_price ? `KES ${item.selling_price.toLocaleString()}` : '—'}
          </p>

        </div>
        <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-slate-50 text-slate-300 group-hover:bg-slate-900 group-hover:text-white transition-all">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
        </div>
      </div>
    </div>
  )
}

export function POSGrid({ stock }: { stock: POSInventory[] }) {
  const [selected, setSelected] = useState<POSInventory | null>(null)

  const [filters, setFilters] = useState({
    search: '',
    deviceType: '',
    brand: '',
    supplier: '',
    minPrice: '',
    maxPrice: '',
    ram: '',
    storage: ''
  })

  // Extract unique suppliers (not directly available in POSInventory, 
  // but we can keep the filter placeholder for now or remove it)
  const suppliers: string[] = []


  const filteredStock = stock.filter((item) => {
    const s = filters.search.toLowerCase()
    const name = (item.canonical_name || '').toLowerCase()
    const specs = (typeof item.specs === 'string' ? item.specs : '').toLowerCase()



    // 1. Search
    if (s && !name.includes(s) && !specs.includes(s)) return false


    // 2. Device Type
    if (filters.deviceType) {
      const type = filters.deviceType
      if (type === 'phone' && !name.includes('iphone') && !name.includes('phone') && !name.includes('samsung s')) return false
      if (type === 'laptop' && !name.includes('laptop') && !name.includes('macbook') && !name.includes('book')) return false
      if (type === 'monitor' && !name.includes('monitor')) return false
      if (type === 'desktop' && !name.includes('desktop') && !name.includes('tower')) return false
      if (type === 'aio' && !name.includes('aio') && !name.includes('all in one') && !name.includes('imac')) return false
    }

    // 3. Brand
    if (filters.brand) {
      const b = filters.brand
      if (b === 'apple' && !name.includes('apple') && !name.includes('iphone') && !name.includes('macbook') && !name.includes('ipad') && !name.includes('imac')) return false
      if (!name.includes(b)) return false
    }

    // 4. Supplier - Skip for now since it's aggregated


    // 5. Price
    const price = item.selling_price || 0

    if (filters.minPrice && price < Number(filters.minPrice)) return false
    if (filters.maxPrice && price > Number(filters.maxPrice)) return false

    // 6. RAM / Storage
    if (filters.ram && !specs.includes(filters.ram.toLowerCase())) return false
    if (filters.storage && !specs.includes(filters.storage.toLowerCase())) return false

    return true
  })

  return (
    <div className="space-y-8">
      <POSFilterBar 
        filters={filters} 
        setFilters={setFilters} 
        suppliers={suppliers}
      />

      {filteredStock.length === 0 ? (
        <div className="py-20 text-center bg-white border-2 border-dashed border-slate-100 rounded-3xl">
          <span className="text-6xl grayscale opacity-20">🔍</span>
          <h3 className="text-xl font-black text-slate-900 mt-4">No matching products</h3>
          <p className="text-slate-400 text-sm mt-1 font-bold uppercase tracking-widest">Try adjusting your filters or search term</p>
          <button 
            onClick={() => setFilters({ search: '', deviceType: '', brand: '', supplier: '', minPrice: '', maxPrice: '', ram: '', storage: '' })}
            className="mt-6 text-xs font-black text-slate-900 underline underline-offset-4 decoration-2"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredStock.map((item) => (
            <StockCard
              key={item.catalogue_id}
              item={item}

              onSelect={() => setSelected(item)}
            />
          ))}
        </div>
      )}

      {selected && (
        <StockDetailModal
          item={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  )
}
