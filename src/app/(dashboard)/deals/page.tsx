import { getAvailableStock } from '@/repositories/salesRepository'
import { POSGrid } from '@/components/pos/pos-grid'
import { Card, CardContent } from '@/components/ui/card'

export const revalidate = 30

export default async function POSPage() {
  const stock = await getAvailableStock()

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">Point of Sale</h2>
          <p className="text-slate-500">
            {stock.length > 0
              ? `${stock.length} item${stock.length === 1 ? '' : 's'} available — click any to view details and sell.`
              : 'No stock available.'}
          </p>
        </div>
        <a
          href="/ingest"
          className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-all"
        >
          + Add Stock via Ingestor
        </a>
      </div>

      {stock.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-24 text-center">
            <p className="text-5xl mb-5">📦</p>
            <p className="text-xl font-bold text-slate-900">No inventory available</p>
            <p className="text-sm text-slate-400 mt-2 max-w-sm">
              Use the AI Ingestor to paste a supplier WhatsApp message and automatically extract laptop stock.
            </p>
            <a
              href="/ingest"
              className="mt-6 rounded-lg bg-slate-900 px-6 py-3 text-sm font-bold text-white hover:bg-slate-800 transition-all"
            >
              Open AI Ingestor →
            </a>
          </CardContent>
        </Card>
      ) : (
        <POSGrid stock={stock} />
      )}
    </div>
  )
}
