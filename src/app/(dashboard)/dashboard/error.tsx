'use client'

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-4">
      <div className="text-4xl">⚠️</div>
      <h2 className="text-xl font-bold text-slate-900">Failed to load dashboard data</h2>
      <p className="text-sm text-slate-500 max-w-md">
        {error.message.includes('SUPABASE')
          ? 'Database connection failed. Please check your environment variables.'
          : 'There was an error fetching your data. This may be a temporary issue.'}
      </p>
      <button
        onClick={reset}
        className="rounded-lg bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition-all"
      >
        Try again
      </button>
    </div>
  )
}
