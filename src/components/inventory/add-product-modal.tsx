'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AddProductModal({ isOpen, onClose, onSuccess }: Props) {
  const [formData, setFormData] = useState({
    canonical_name: '',
    category: 'laptop',
    pricing_mode: 'auto_tiered' as 'auto_tiered' | 'manual',
    wholesale_price: '',
    selling_price: '',
    specs: '',
    initial_quantity: '0'
  });
  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const response = await fetch('/api/catalogue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          item: {
            canonical_name: formData.canonical_name,
            category: formData.category,
            pricing_mode: formData.pricing_mode,
            wholesale_price: Number(formData.wholesale_price),
            selling_price: formData.pricing_mode === 'manual' ? Number(formData.selling_price) : undefined,
            specs: formData.specs
          },
          initialQuantity: Number(formData.initial_quantity)
        })
      });

      if (response.ok) {
        onSuccess();
        onClose();
        setFormData({
          canonical_name: '',
          category: 'laptop',
          pricing_mode: 'auto_tiered',
          wholesale_price: '',
          selling_price: '',
          specs: '',
          initial_quantity: '0'
        });
      } else {
        const error = await response.json();
        throw new Error(error.error || 'Failed to save product');
      }
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col">
        <div className="bg-slate-900 px-8 py-8 text-white">
          <h2 className="text-2xl font-black">Record New Product</h2>
          <p className="text-slate-400 text-sm font-medium mt-1">Add a manually purchased or imported item to the catalogue.</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6 overflow-y-auto max-h-[70vh]">
          <div className="grid grid-cols-2 gap-6">
            <div className="col-span-2 space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Product Name / Model</label>
              <input
                required
                type="text"
                value={formData.canonical_name}
                onChange={(e) => setFormData({ ...formData, canonical_name: e.target.value })}
                placeholder="e.g. MacBook Pro M3 14-inch"
                className="w-full rounded-2xl border-2 border-slate-50 bg-slate-50 px-5 py-3 text-sm font-bold text-slate-900 focus:outline-none focus:border-slate-900 focus:bg-white transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full rounded-2xl border-2 border-slate-50 bg-slate-50 px-5 py-3 text-sm font-bold text-slate-900 focus:outline-none focus:border-slate-900 focus:bg-white transition-all appearance-none"
              >
                <option value="laptop">Laptop</option>
                <option value="phone">Phone</option>
                <option value="tablet">Tablet</option>
                <option value="monitor">Monitor</option>
                <option value="accessory">Accessory</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Initial Quantity</label>
              <input
                type="number"
                value={formData.initial_quantity}
                onChange={(e) => setFormData({ ...formData, initial_quantity: e.target.value })}
                className="w-full rounded-2xl border-2 border-slate-50 bg-slate-50 px-5 py-3 text-sm font-bold text-slate-900 focus:outline-none focus:border-slate-900 focus:bg-white transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Wholesale Price (KES)</label>
              <input
                required
                type="number"
                value={formData.wholesale_price}
                onChange={(e) => setFormData({ ...formData, wholesale_price: e.target.value })}
                className="w-full rounded-2xl border-2 border-slate-50 bg-slate-50 px-5 py-3 text-sm font-bold text-slate-900 focus:outline-none focus:border-slate-900 focus:bg-white transition-all font-mono"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Pricing Mode</label>
              <select
                value={formData.pricing_mode}
                onChange={(e) => setFormData({ ...formData, pricing_mode: e.target.value as any })}
                className="w-full rounded-2xl border-2 border-slate-50 bg-slate-50 px-5 py-3 text-sm font-bold text-slate-900 focus:outline-none focus:border-slate-900 focus:bg-white transition-all appearance-none"
              >
                <option value="auto_tiered">Auto Tiered (Default)</option>
                <option value="manual">Manual Override</option>
              </select>
            </div>

            {formData.pricing_mode === 'manual' && (
              <div className="col-span-2 space-y-2 animate-in slide-in-from-top-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Selling Price (KES)</label>
                <input
                  required
                  type="number"
                  value={formData.selling_price}
                  onChange={(e) => setFormData({ ...formData, selling_price: e.target.value })}
                  className="w-full rounded-2xl border-2 border-slate-50 bg-slate-50 px-5 py-3 text-sm font-black text-emerald-600 focus:outline-none focus:border-slate-900 focus:bg-white transition-all font-mono"
                />
              </div>
            )}

            <div className="col-span-2 space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Specifications (Comma separated)</label>
              <textarea
                value={formData.specs}
                onChange={(e) => setFormData({ ...formData, specs: e.target.value })}
                placeholder="e.g. 16GB RAM, 512GB SSD, Space Gray"
                className="w-full rounded-2xl border-2 border-slate-50 bg-slate-50 px-5 py-3 text-sm font-bold text-slate-900 focus:outline-none focus:border-slate-900 focus:bg-white transition-all h-24"
              />
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={onClose}
              className="flex-1 rounded-2xl py-6 font-black"
            >
              Cancel
            </Button>
            <Button 
              disabled={isSaving}
              type="submit"
              className="flex-1 rounded-2xl bg-slate-900 py-6 font-black text-white hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/10"
            >
              {isSaving ? 'Recording...' : 'Complete Recording'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
