'use client'

import React from 'react'

interface FilterState {
  search: string
  deviceType: string
  brand: string
  supplier: string
  minPrice: string
  maxPrice: string
  ram: string
  storage: string
}

interface Props {
  filters: FilterState
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>
  suppliers: string[]
}

export function POSFilterBar({ filters, setFilters, suppliers }: Props) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFilters(prev => ({ ...prev, [name]: value }))
  }

  const clearFilters = () => {
    setFilters({
      search: '',
      deviceType: '',
      brand: '',
      supplier: '',
      minPrice: '',
      maxPrice: '',
      ram: '',
      storage: ''
    })
  }

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 shadow-none space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-6 gap-4">
        
        {/* Search */}
        <div className="md:col-span-2 lg:col-span-2 space-y-1.5">
          <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Search Products</label>
          <div className="relative">
            <input
              type="text"
              name="search"
              value={filters.search}
              onChange={handleChange}
              placeholder="Search by name, model, specs..."
              className="w-full rounded-xl border-2 border-slate-50 bg-slate-50 px-4 py-2.5 text-sm font-bold text-slate-900 focus:outline-none focus:border-slate-900 focus:bg-white transition-all pl-10"
            />
            <svg className="absolute left-3 top-3 text-slate-400" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          </div>
        </div>

        {/* Device Type */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Device Type</label>
          <select
            name="deviceType"
            value={filters.deviceType}
            onChange={handleChange}
            className="w-full rounded-xl border-2 border-slate-50 bg-slate-50 px-3 py-2.5 text-sm font-bold text-slate-900 focus:outline-none focus:border-slate-900 focus:bg-white transition-all"
          >
            <option value="">All Types</option>
            <option value="phone">Phone / Mobile</option>
            <option value="laptop">Laptop</option>
            <option value="desktop">Desktop</option>
            <option value="monitor">Monitor</option>
            <option value="aio">All-in-One</option>
          </select>
        </div>

        {/* Brand */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Brand</label>
          <select
            name="brand"
            value={filters.brand}
            onChange={handleChange}
            className="w-full rounded-xl border-2 border-slate-50 bg-slate-50 px-3 py-2.5 text-sm font-bold text-slate-900 focus:outline-none focus:border-slate-900 focus:bg-white transition-all"
          >
            <option value="">All Brands</option>
            <option value="apple">Apple / MacBook</option>
            <option value="hp">HP</option>
            <option value="dell">Dell</option>
            <option value="lenovo">Lenovo</option>
            <option value="samsung">Samsung</option>
          </select>
        </div>

        {/* Supplier */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Supplier</label>
          <select
            name="supplier"
            value={filters.supplier}
            onChange={handleChange}
            className="w-full rounded-xl border-2 border-slate-50 bg-slate-50 px-3 py-2.5 text-sm font-bold text-slate-900 focus:outline-none focus:border-slate-900 focus:bg-white transition-all"
          >
            <option value="">All Suppliers</option>
            {suppliers.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        {/* Price Range */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Price (KES)</label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              name="minPrice"
              value={filters.minPrice}
              onChange={handleChange}
              placeholder="Min"
              className="w-full rounded-xl border-2 border-slate-50 bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-900 focus:outline-none focus:border-slate-900 focus:bg-white transition-all"
            />
            <input
              type="number"
              name="maxPrice"
              value={filters.maxPrice}
              onChange={handleChange}
              placeholder="Max"
              className="w-full rounded-xl border-2 border-slate-50 bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-900 focus:outline-none focus:border-slate-900 focus:bg-white transition-all"
            />
          </div>
        </div>

      </div>

      <div className="flex flex-wrap gap-4 pt-2 border-t border-slate-50">
        {/* RAM */}
        <div className="flex items-center gap-2">
          <label className="text-[9px] font-black uppercase text-slate-400">RAM:</label>
          {['4GB', '8GB', '16GB', '32GB'].map(size => (
            <button
              key={size}
              onClick={() => setFilters(prev => ({ ...prev, ram: prev.ram === size ? '' : size }))}
              className={`px-3 py-1 rounded-lg text-[10px] font-black transition-all ${filters.ram === size ? 'bg-slate-900 text-white shadow-lg' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
            >
              {size}
            </button>
          ))}
        </div>

        {/* Storage */}
        <div className="flex items-center gap-2">
          <label className="text-[9px] font-black uppercase text-slate-400">Storage:</label>
          {['128GB', '256GB', '512GB', '1TB'].map(size => (
            <button
              key={size}
              onClick={() => setFilters(prev => ({ ...prev, storage: prev.storage === size ? '' : size }))}
              className={`px-3 py-1 rounded-lg text-[10px] font-black transition-all ${filters.storage === size ? 'bg-slate-900 text-white shadow-lg' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
            >
              {size}
            </button>
          ))}
        </div>

        <button 
          onClick={clearFilters}
          className="ml-auto text-[10px] font-black text-rose-500 uppercase tracking-widest hover:text-rose-600 transition-colors"
        >
          Clear All
        </button>
      </div>
    </div>
  )
}
