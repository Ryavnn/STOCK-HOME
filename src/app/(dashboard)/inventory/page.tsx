'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AddProductModal } from '@/components/inventory/add-product-modal';
import { EditProductModal } from '@/components/inventory/edit-product-modal';

interface CatalogueItem {

  id: string;
  canonical_name: string;
  category: string;
  pricing_mode: 'auto_tiered' | 'manual';
  wholesale_price: number;
  selling_price: number;
  margin: number;
  specs: any;
  updated_at: string;
}

export default function InventoryPage() {
  const [items, setItems] = useState<CatalogueItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CatalogueItem | null>(null);


  useEffect(() => {

    fetchItems();
  }, []);

  const fetchItems = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('q', search);
      if (category && category !== 'all') params.append('category', category);
      
      const response = await fetch(`/api/catalogue?${params.toString()}`);
      const data = await response.json();
      if (response.ok) {
        setItems(data.items || []);
      }
    } catch (err) {
      console.error('Failed to fetch items', err);
    } finally {
      setIsLoading(false);
    }
  };


  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to remove this item from the catalogue? This will not delete existing sales records.')) return;
    
    try {
      const response = await fetch(`/api/catalogue/${id}`, { method: 'DELETE' });
      if (response.ok) {
        setItems(items.filter(i => i.id !== id));
      }
    } catch (err) {
      console.error('Failed to delete item', err);
      alert('Failed to delete item');
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchItems();
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between px-2 gap-4">
        <div>
          <h2 className="text-3xl font-black tracking-tight text-slate-900">Inventory Master</h2>
          <p className="text-slate-500 font-medium mt-1">Manage your product catalogue, recording imports, and manual overrides.</p>
        </div>
        <Button 
          onClick={() => setIsAddModalOpen(true)}
          className="w-full sm:w-auto rounded-2xl bg-slate-900 px-6 py-6 font-black text-white shadow-xl shadow-slate-900/20 hover:bg-slate-800 transition-all active:scale-95"
        >
          + Record New Product
        </Button>
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 shadow-none">
        <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Search by product name or model..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-2xl border-2 border-slate-50 bg-slate-50 px-6 py-4 text-sm font-bold text-slate-900 focus:outline-none focus:border-slate-900 focus:bg-white transition-all pl-14"
            />
            <svg className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          </div>
          
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              // Auto-fetch on change for better UX
              setIsLoading(true);
              const params = new URLSearchParams();
              if (search) params.append('q', search);
              if (e.target.value !== 'all') params.append('category', e.target.value);
              fetch(`/api/catalogue?${params.toString()}`)
                .then(r => r.json())
                .then(data => {
                  setItems(data.items || []);
                  setIsLoading(false);
                });
            }}
            className="w-full md:w-auto rounded-2xl border-2 border-slate-50 bg-slate-50 px-6 py-4 text-sm font-black text-slate-900 focus:outline-none focus:border-slate-900 focus:bg-white transition-all appearance-none min-w-[160px]"
          >
            <option value="all">All Categories</option>
            <option value="laptop">Laptops</option>
            <option value="phone">Phones</option>
            <option value="tablet">Tablets</option>
            <option value="monitor">Monitors</option>
            <option value="accessory">Accessories</option>
            <option value="other">Other</option>
          </select>

          <Button type="submit" className="w-full md:w-auto rounded-2xl px-10 py-6 md:py-4 bg-slate-900 text-white font-black hover:bg-slate-800 transition-all">Search</Button>
        </form>
      </div>


      <Card variant="soft" className="border-slate-200 overflow-hidden rounded-2xl">
        <CardContent className="p-0 overflow-x-auto">
          <Table className="min-w-[800px]">
            <TableHeader className="bg-slate-50/50">
              <TableRow className="hover:bg-transparent border-slate-100">
                <TableHead className="w-[300px] py-6 px-8 text-[10px] font-black uppercase tracking-widest text-slate-400">Product Name</TableHead>
                <TableHead className="py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Category</TableHead>
                <TableHead className="py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Pricing Mode</TableHead>
                <TableHead className="py-6 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Wholesale</TableHead>
                <TableHead className="py-6 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Selling Price</TableHead>
                <TableHead className="py-6 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Margin</TableHead>
                <TableHead className="py-6 px-8 text-right text-[10px] font-black uppercase tracking-widest text-slate-400">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-64 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-slate-900"></div>
                      <p className="text-sm font-bold text-slate-400">Loading master catalogue...</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-64 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <span className="text-4xl grayscale opacity-20">📦</span>
                      <p className="text-lg font-black text-slate-900 mt-2">Catalogue is empty</p>
                      <p className="text-sm text-slate-400 font-bold uppercase tracking-widest">Add items manually or use the AI ingestor</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                items.map((item) => (
                  <TableRow key={item.id} className="hover:bg-slate-50/50 transition-colors border-slate-100 group">
                    <TableCell className="py-6 px-8">
                      <p className="font-black text-slate-900 text-sm">{item.canonical_name}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase mt-0.5 truncate max-w-[200px]">
                        {typeof item.specs === 'string' ? item.specs : JSON.stringify(item.specs)}
                      </p>
                    </TableCell>
                    <TableCell className="py-6">
                      <Badge variant="outline" className="rounded-lg border-slate-200 text-slate-600 font-black uppercase text-[10px] px-2 py-0.5">
                        {item.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-6">
                      <div className="flex items-center gap-2">
                        <div className={`h-2 w-2 rounded-full ${item.pricing_mode === 'auto_tiered' ? 'bg-emerald-500' : 'bg-slate-900'}`}></div>
                        <span className={`text-[10px] font-black uppercase tracking-tight ${item.pricing_mode === 'auto_tiered' ? 'text-emerald-600' : 'text-slate-900'}`}>
                          {item.pricing_mode.replace('_', ' ')}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="py-6 text-right font-mono font-bold text-slate-500 text-sm">
                      KES {item.wholesale_price?.toLocaleString()}
                    </TableCell>
                    <TableCell className="py-6 text-right font-mono font-black text-slate-900 text-sm">
                      KES {item.selling_price?.toLocaleString()}
                    </TableCell>
                    <TableCell className="py-6 text-right font-mono font-black text-emerald-600 text-sm">
                      +{item.margin?.toLocaleString()}
                    </TableCell>
                    <TableCell className="py-6 px-8 text-right space-x-2 whitespace-nowrap">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="rounded-xl text-slate-400 hover:text-slate-900 hover:bg-slate-100"
                        onClick={() => setEditingItem(item)}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                        onClick={() => handleDelete(item.id)}
                      >

                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="14" y1="11" y2="17"/><line x1="14" x2="10" y1="11" y2="17"/></svg>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <AddProductModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        onSuccess={fetchItems}
      />

      <EditProductModal
        isOpen={!!editingItem}
        item={editingItem}
        onClose={() => setEditingItem(null)}
        onSuccess={fetchItems}
      />
    </div>
  );
}

