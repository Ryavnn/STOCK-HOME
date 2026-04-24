'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface PricingTier {
  id?: string;
  min_price: number;
  max_price: number | null;
  markup: number;
}

export default function PricingSettingsPage() {
  const [tiers, setTiers] = useState<PricingTier[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  useEffect(() => {
    fetchTiers();
  }, []);

  const fetchTiers = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/settings/pricing');
      const data = await response.json();
      if (response.ok) {
        setTiers(data.tiers || []);
      }
    } catch (err) {
      console.error('Failed to fetch tiers', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddTier = () => {
    const lastTier = tiers[tiers.length - 1];
    const newMin = lastTier ? (lastTier.max_price || lastTier.min_price) + 1 : 0;
    setTiers([...tiers, { min_price: newMin, max_price: null, markup: 0 }]);
  };

  const handleRemoveTier = (index: number) => {
    setTiers(tiers.filter((_, i) => i !== index));
  };

  const handleUpdateTier = (index: number, field: keyof PricingTier, value: any) => {
    const newTiers = [...tiers];
    newTiers[index] = { ...newTiers[index], [field]: value };
    setTiers(newTiers);
  };

  const handleSave = async () => {
    setIsSaving(true);
    setMessage(null);
    try {
      const response = await fetch('/api/settings/pricing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tiers }),
      });

      if (response.ok) {
        setMessage({ type: 'success', text: 'Pricing tiers updated successfully!' });
        fetchTiers();
      } else {
        const data = await response.json();
        throw new Error(data.error || 'Failed to save');
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-20">
      <div className="px-2">
        <h2 className="text-3xl font-bold tracking-tight text-slate-900">Pricing Strategy</h2>
        <p className="text-slate-500">Configure your automatic markup tiers. These rules apply to all items in "Auto Tiered" mode.</p>
      </div>

      <Card className="shadow-xl border-slate-200 overflow-hidden bg-white">
        <CardHeader className="bg-slate-900 text-white p-6">
          <CardTitle className="text-lg font-bold flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-xl">📈</span>
            Tiered Markup Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="p-8 space-y-6">
          <div className="space-y-4">
            <div className="grid grid-cols-12 gap-4 px-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
              <div className="col-span-3">Min Price (KES)</div>
              <div className="col-span-3">Max Price (KES)</div>
              <div className="col-span-4">Markup Amount (KES)</div>
              <div className="col-span-2 text-right">Action</div>
            </div>

            {tiers.length === 0 ? (
              <div className="text-center py-10 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                <p className="text-slate-400 text-sm font-medium">No pricing tiers defined. Add one to start.</p>
              </div>
            ) : (
              tiers.map((tier, index) => (
                <div key={index} className="grid grid-cols-12 gap-4 items-center bg-slate-50/50 p-4 rounded-2xl border border-slate-100 group transition-all hover:bg-white hover:shadow-md">
                  <div className="col-span-3">
                    <input
                      type="number"
                      value={tier.min_price}
                      onChange={(e) => handleUpdateTier(index, 'min_price', Number(e.target.value))}
                      className="w-full rounded-xl border-2 border-slate-100 bg-white px-3 py-2 text-sm font-bold text-slate-900 focus:outline-none focus:border-slate-900 transition-all"
                    />
                  </div>
                  <div className="col-span-3">
                    <input
                      type="number"
                      value={tier.max_price || ''}
                      placeholder="Infinity"
                      onChange={(e) => handleUpdateTier(index, 'max_price', e.target.value === '' ? null : Number(e.target.value))}
                      className="w-full rounded-xl border-2 border-slate-100 bg-white px-3 py-2 text-sm font-bold text-slate-900 focus:outline-none focus:border-slate-900 transition-all"
                    />
                  </div>
                  <div className="col-span-4">
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">+</span>
                      <input
                        type="number"
                        value={tier.markup}
                        onChange={(e) => handleUpdateTier(index, 'markup', Number(e.target.value))}
                        className="w-full rounded-xl border-2 border-slate-100 bg-white pl-7 pr-3 py-2 text-sm font-black text-emerald-600 focus:outline-none focus:border-slate-900 transition-all"
                      />
                    </div>
                  </div>
                  <div className="col-span-2 text-right">
                    <button
                      onClick={() => handleRemoveTier(index)}
                      className="p-2 text-slate-300 hover:text-rose-500 transition-colors"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="14" y1="11" y2="17"/><line x1="14" x2="10" y1="11" y2="17"/></svg>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <Button
              variant="outline"
              onClick={handleAddTier}
              className="flex-1 rounded-xl border-2 border-slate-200 py-6 font-bold hover:bg-slate-50 transition-all"
            >
              + Add New Bracket
            </Button>
            <Button
              disabled={isSaving}
              onClick={handleSave}
              className="flex-1 rounded-xl bg-slate-900 py-6 font-black text-white shadow-xl hover:bg-slate-800 transition-all disabled:opacity-50"
            >
              {isSaving ? 'Saving Changes...' : 'Save Strategy'}
            </Button>
          </div>

          {message && (
            <div className={`rounded-xl border p-4 animate-in fade-in slide-in-from-top-2 ${
              message.type === 'success' ? 'border-emerald-100 bg-emerald-50 text-emerald-800' : 'border-rose-100 bg-rose-50 text-rose-800'
            }`}>
              <p className="text-sm font-bold">{message.text}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="p-6 bg-slate-900 rounded-3xl flex gap-5 items-center shadow-2xl shadow-slate-900/20">
         <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-xl">💡</div>
         <p className="text-[11px] text-slate-400 leading-relaxed font-medium">
          <span className="font-black text-white mr-1 uppercase tracking-wider">How it works:</span> 
          The system finds the highest matching bracket for an item's wholesale price and adds the markup. If an item is set to <span className="text-white font-bold">Manual Mode</span>, these rules are ignored and you can specify a fixed price.
         </p>
      </div>
    </div>
  );
}
