'use client'

import React from 'react'
import type { Sale } from '@/types/database'

interface Props {
  sale: Sale
  onClose: () => void
}

import { toPng } from 'html-to-image'

export function Receipt({ sale, onClose }: Props) {
  const handlePrint = () => {
    window.print()
  }

  const handleDownload = async () => {
    const node = document.getElementById('receipt-content')
    if (!node) return

    try {
      // Temporarily remove max-height and scrolling for the capture
      const originalStyle = node.style.maxHeight
      const originalOverflow = node.style.overflow
      node.style.maxHeight = 'none'
      node.style.overflow = 'visible'

      const dataUrl = await toPng(node, {
        backgroundColor: '#ffffff',
        quality: 1,
        pixelRatio: 2, // High resolution
      })

      // Restore style
      node.style.maxHeight = originalStyle
      node.style.overflow = originalOverflow

      const link = document.createElement('a')
      link.download = `receipt-${sale.id.slice(0, 8)}.png`
      link.href = dataUrl
      link.click()
    } catch (err) {
      console.error('Failed to download receipt', err)
      alert('Failed to generate image. Please use Print instead.')
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md print:p-0 print:bg-white">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[95vh] print:max-h-none print:shadow-none print:w-full print:max-w-none print:rounded-none">
        
        {/* Receipt Body - Scrollable */}
        <div id="receipt-content" className="p-8 space-y-8 flex-1 overflow-y-auto print:overflow-visible print:p-10">
          
          {/* Header */}
          <div className="text-center space-y-2 border-b pb-8">
            <h1 className="text-3xl font-black tracking-tighter text-slate-900 uppercase">Stock Home</h1>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Premium Hardware & Inventory</p>
            <div className="pt-2 text-[10px] text-slate-400 font-mono">
              INVOICE #{sale.id.slice(0, 8).toUpperCase()}
            </div>
          </div>

          {/* Customer & Info */}
          <div className="flex justify-between text-sm">
            <div className="space-y-1">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Billed To</p>
              <p className="font-bold text-slate-900">{sale.customer_name ?? 'Walk-in Customer'}</p>
            </div>
            <div className="text-right space-y-1">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Date</p>
              <p className="font-bold text-slate-900">{new Date(sale.created_at).toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
            </div>
          </div>

          {/* Item Table */}
          <div className="space-y-4">
            <div className="border-b-2 border-slate-900 pb-2 flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-900">
              <span>Item Description</span>
              <div className="flex gap-8">
                <span>Qty</span>
                <span className="w-24 text-right">Total</span>
              </div>
            </div>
            
            <div className="flex justify-between py-2">
              <div className="space-y-1">
                <p className="font-bold text-slate-900 leading-tight">{sale.item_name}</p>
                <p className="text-[10px] text-slate-400 font-mono">ID: {sale.canonical_item_id}</p>
              </div>
              <div className="flex gap-8">
                <span className="font-bold text-slate-900">{sale.quantity_sold}</span>
                <span className="w-24 text-right font-black text-slate-900 font-mono">KES {sale.total_price.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Totals */}
          <div className="border-t-2 border-slate-900 pt-6 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="font-bold text-slate-400">Subtotal</span>
              <span className="font-bold text-slate-900 font-mono">KES {sale.total_price.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="font-bold text-slate-400">VAT (16%)</span>
              <span className="font-bold text-slate-900 font-mono">KES {(sale.total_price * 0.16).toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="font-bold text-slate-400">Payment Method</span>
              <span className="font-bold text-slate-900 uppercase tracking-wider text-xs">{sale.payment_method}</span>
            </div>
            <div className="flex justify-between pt-4 text-xl">
              <span className="font-black text-slate-900 uppercase italic">Grand Total</span>
              <span className="font-black text-slate-900 font-mono">KES {(sale.total_price * 1.16).toLocaleString()}</span>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center pt-10 pb-4 space-y-1">
            <p className="text-sm font-bold text-slate-900">Thank you for your business!</p>
            <p className="text-[10px] text-slate-400">Terms: No returns on hardware after 7 days.</p>
          </div>
        </div>

        {/* Action Buttons (Hidden on Print) */}
        <div className="bg-slate-50 p-6 border-t flex gap-4 print:hidden">
          <button 
            onClick={onClose}
            className="flex-1 rounded-xl border border-slate-200 bg-white py-4 text-sm font-bold text-slate-700 hover:bg-slate-100 transition-all"
          >
            Close
          </button>
          <button 
            onClick={handleDownload}
            className="flex-1 rounded-xl border border-slate-200 bg-white py-4 text-sm font-bold text-slate-700 hover:bg-slate-100 transition-all flex items-center justify-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
            Download
          </button>
          <button 
            onClick={handlePrint}
            className="flex-1 rounded-xl bg-slate-900 py-4 text-sm font-black text-white hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20 flex items-center justify-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/></svg>
            Print
          </button>
        </div>
      </div>

      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #receipt-content, #receipt-content * {
            visibility: visible;
          }
          #receipt-content {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
        }
      `}</style>
    </div>
  )
}
