'use client';

import { useState, useEffect } from 'react';

export default function IngestPage() {
  const [senderId, setSenderId] = useState('WHATSAPP_TEST_USER');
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
      // Refresh stock table after successful ingestion
      fetchStock();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 p-8 font-sans">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12">
        
        {/* Left Column: Input Form */}
        <div className="lg:col-span-4 space-y-8">
          <header className="space-y-2">
            <h1 className="text-4xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
              Stock Ingester
            </h1>
            <p className="text-slate-400">
              AI-powered stock extraction from WhatsApp messages.
            </p>
          </header>

          <form onSubmit={handleSubmit} className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
            <div className="space-y-4">
              <div className="flex flex-col space-y-2">
                <label htmlFor="sender_id" className="text-sm font-medium text-slate-400 uppercase tracking-wider">
                  Sender Identifier
                </label>
                <input
                  id="sender_id"
                  type="text"
                  value={senderId}
                  onChange={(e) => setSenderId(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  placeholder="e.g. WhatsApp Supplier"
                  required
                />
              </div>

              <div className="flex flex-col space-y-2">
                <label htmlFor="raw_text" className="text-sm font-medium text-slate-400 uppercase tracking-wider">
                  Raw Message Body
                </label>
                <textarea
                  id="raw_text"
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 h-48 focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none font-mono text-sm"
                  placeholder="Paste raw stock message here..."
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || !rawText}
              className={`w-full py-4 rounded-xl font-bold text-lg transition-all ${
                isLoading 
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                  : 'bg-gradient-to-r from-blue-600 to-blue-500 hover:scale-[1.01] active:scale-[0.99] shadow-lg shadow-blue-900/20'
              }`}
            >
              {isLoading ? 'Processing Pipeline...' : 'Process Ingestion'}
            </button>
          </form>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl text-red-400">
              <h3 className="font-bold mb-1 uppercase tracking-widest text-[10px]">⚠️ Ingestion Error</h3>
              <p className="text-sm">{error}</p>
            </div>
          )}

          {result && (
            <div className="p-4 rounded-xl border bg-emerald-500/10 border-emerald-500/20 text-emerald-400 animate-in fade-in slide-in-from-bottom-2">
              <h3 className="font-bold mb-1 uppercase tracking-widest text-[10px]">Pipeline Success</h3>
              <p className="text-xl font-bold">{result.status}</p>
              <p className="text-xs opacity-70">Saved {result.parsed_items_count} items to the vault.</p>
            </div>
          )}
        </div>

        {/* Right Column: Database Table */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex justify-between items-end">
            <div>
              <h2 className="text-2xl font-bold text-slate-200">Current Vault</h2>
              <p className="text-slate-500 text-sm">Latest items stored in Supabase</p>
            </div>
            <button 
              onClick={fetchStock}
              className="text-xs text-blue-400 hover:text-blue-300 transition-colors uppercase tracking-widest font-bold"
            >
              {isFetchingStock ? 'Refreshing...' : 'Refresh Table'}
            </button>
          </div>

          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
            <div className="max-h-[75vh] overflow-y-auto">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 bg-slate-900 text-slate-400 text-[10px] uppercase tracking-widest font-bold border-b border-slate-800">
                  <tr>
                    <th className="px-6 py-4">Item Name</th>
                    <th className="px-6 py-4">Specs</th>
                    <th className="px-6 py-4 text-center">Qty</th>
                    <th className="px-6 py-4 text-right">Price</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {stock.length === 0 && !isFetchingStock ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center text-slate-500 italic text-sm">
                        Database vault is currently empty. Start by ingesting a message.
                      </td>
                    </tr>
                  ) : (
                    stock.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-800/30 transition-colors group">
                        <td className="px-6 py-4">
                          <div className="flex flex-col">
                            <span className="text-slate-200 font-medium">{item.canonical_item_id}</span>
                            <span className="text-[10px] text-slate-500 font-mono italic">{item.original_item_name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          {item.specs ? (
                            <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-400 text-[11px] border border-slate-700">
                              {item.specs}
                            </span>
                          ) : (
                            <span className="text-slate-600 italic text-xs">-</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-center font-mono text-sm text-slate-400">{item.quantity ?? '-'}</td>
                        <td className="px-6 py-4 text-right">
                          <div className="font-mono text-sm font-bold text-slate-200">
                            {item.price ? new Intl.NumberFormat('en-KE', { style: 'currency', currency: item.currency }).format(item.price) : '-'}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="p-4 bg-blue-500/5 border border-blue-500/10 rounded-xl flex gap-4 items-start">
             <div className="text-blue-500 mt-1">💡</div>
             <p className="text-[11px] text-blue-400/80 leading-relaxed">
              <span className="font-bold mr-1 uppercase">Extraction Rule:</span> 
              The AI now automatically splits hardware details (Storage, RAM, Processor) into the <span className="text-blue-300 font-bold">Specs</span> column while keeping your <span className="text-blue-300 font-bold">Item Name</span> clean and normalized.
             </p>
          </div>
        </div>

      </div>
    </div>
  );
}
