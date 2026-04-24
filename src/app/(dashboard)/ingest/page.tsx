'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function IngestPage() {
  const [senderId, setSenderId] = useState('WHATSAPP_SUPPLIER');
  const [rawText, setRawText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [stock, setStock] = useState<any[]>([]);
  const [isFetchingStock, setIsFetchingStock] = useState(false);

  const fetchStock = async () => {
    setIsFetchingStock(true);
    try {
      const response = await fetch('/api/stock');
      const data = await response.json();
      if (response.ok) {
        setStock(data.stock || []);
      }
    } catch (err) {
      console.error('Failed to fetch stock', err);
    } finally {
      setIsFetchingStock(false);
    }
  };

  useEffect(() => {
    fetchStock();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawText.trim()) return;

    setIsLoading(true);
    setResult(null);
    setError(null);

    try {
      const response = await fetch('/api/ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sender_id: senderId, raw_text: rawText }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Ingestion failed');
      }

      setResult(data);
      setRawText(''); 
      fetchStock();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-20">
      <div className="px-2">
        <h2 className="text-3xl font-bold tracking-tight text-slate-900">AI Stock Ingestor</h2>
        <p className="text-slate-500">Paste supplier messages to automatically extract and normalize laptop inventory.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Input Form */}
        <div className="lg:col-span-5">
          <Card variant="soft" className="border-slate-200 overflow-hidden">
            <CardHeader className="bg-slate-900 text-white p-6">
              <CardTitle className="text-lg font-bold flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-xl">🤖</span>
                AI Processing Pipeline
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8 space-y-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                      Supplier Identifier (Optional)
                    </label>
                    <input
                      type="text"
                      value={senderId}
                      onChange={(e) => setSenderId(e.target.value)}
                      className="w-full rounded-xl border-2 border-slate-100 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-900 placeholder:text-slate-300 focus:outline-none focus:border-slate-900 focus:bg-white transition-all"
                      placeholder="AI will extract from text if left blank"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                      Raw WhatsApp Message
                    </label>
                    <textarea
                      value={rawText}
                      onChange={(e) => setRawText(e.target.value)}
                      className="w-full rounded-xl border-2 border-slate-100 bg-slate-50 px-4 py-4 h-80 text-sm font-mono text-slate-900 placeholder:text-slate-300 focus:outline-none focus:border-slate-900 focus:bg-white transition-all resize-none leading-relaxed"
                      placeholder="Paste message here... e.g. MacBook Pro 14 2021 16GB 512GB - 1200 USD"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading || !rawText.trim()}
                  className="group relative w-full overflow-hidden rounded-xl bg-slate-900 py-4 font-black text-white shadow-2xl transition-all hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="relative z-10 flex items-center justify-center gap-3">
                    {isLoading ? (
                      <>
                        <svg className="h-5 w-5 animate-spin text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                        Analysing Data...
                      </>
                    ) : (
                      <>
                        Run Extraction Engine
                        <span className="transition-transform group-hover:translate-x-1">→</span>
                      </>
                    )}
                  </div>
                </button>
              </form>

              {error && (
                <div className="rounded-xl border border-rose-100 bg-rose-50 p-4 animate-in fade-in slide-in-from-top-2">
                  <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest mb-1">Extraction Error</p>
                  <p className="text-sm text-rose-700 font-bold leading-tight">{error}</p>
                </div>
              )}

              {result && (
                <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-4 animate-in fade-in slide-in-from-top-2">
                  <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Success</p>
                  <p className="text-sm text-emerald-800 font-black">Processed {result.parsed_items_count} items</p>
                  <p className="text-[11px] text-emerald-600 mt-1 font-medium">Data normalized and saved to inventory vault.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Database Table */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex justify-between items-end px-4">
            <div>
              <h3 className="text-xl font-black text-slate-900 tracking-tight">Inventory Vault</h3>
              <p className="text-slate-400 text-[11px] font-bold uppercase tracking-widest mt-1">Latest normalized records</p>
            </div>
            <button 
              onClick={fetchStock}
              className="group text-[10px] font-black text-slate-400 hover:text-slate-900 transition-all uppercase tracking-[0.2em] flex items-center gap-2"
            >
              {isFetchingStock ? 'Refreshing...' : (
                <>
                  <svg className="group-hover:rotate-180 transition-transform duration-500" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>
                  Sync Vault
                </>
              )}
            </button>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden shadow-none">
            <div className="max-h-[70vh] overflow-y-auto overflow-x-auto">
              <table className="w-full min-w-[600px] text-left border-collapse">
                <thead className="sticky top-0 bg-slate-50 text-slate-400 text-[10px] uppercase tracking-[0.2em] font-black border-b border-slate-100 z-10">
                  <tr>
                    <th className="px-8 py-5">Item</th>
                    <th className="px-8 py-5">Specs</th>
                    <th className="px-8 py-5 text-center">Qty</th>
                    <th className="px-8 py-5 text-right">Price</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {stock.length === 0 && !isFetchingStock ? (
                    <tr>
                      <td colSpan={4} className="px-8 py-24 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <span className="text-5xl grayscale opacity-20">📥</span>
                          <p className="text-sm font-bold text-slate-300">Vault is empty. Ingest stock to see it here.</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    stock.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/50 transition-colors group">
                        <td className="px-8 py-5">
                          <div className="flex flex-col">
                            <span className="text-slate-900 font-black text-sm">{item.canonical_item_id}</span>
                            <span className="text-[10px] text-slate-400 font-mono italic truncate max-w-[200px] mt-0.5">{item.original_item_name}</span>
                          </div>
                        </td>
                        <td className="px-8 py-5">
                          {item.specs ? (
                            <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-[10px] font-black border border-slate-200/50 uppercase tracking-tight">
                              {item.specs}
                            </span>
                          ) : (
                            <span className="text-slate-200 italic text-xs">—</span>
                          )}
                        </td>
                        <td className="px-8 py-5 text-center font-mono text-sm font-black text-slate-900">{item.quantity ?? '-'}</td>
                        <td className="px-8 py-5 text-right">
                          <div className="font-mono text-sm font-black text-slate-900">
                            {item.price ? `${item.currency} ${item.price.toLocaleString()}` : '—'}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="p-6 bg-slate-900 rounded-2xl flex gap-5 items-center shadow-none">
             <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-xl">💡</div>
             <p className="text-[11px] text-slate-400 leading-relaxed font-medium">
              <span className="font-black text-white mr-1 uppercase tracking-wider">Normalization Engine:</span> 
              Our AI automatically extracts <span className="text-white font-bold">Processor</span>, <span className="text-white font-bold">RAM</span>, and <span className="text-white font-bold">Storage</span>. For best results, ensure the message contains clear price and stock markers.
             </p>
          </div>
        </div>

      </div>
    </div>
  );
}
