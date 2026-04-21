import Link from "next/link"

export function Footer() {
  return (
    <footer className="border-t bg-slate-50/50 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2">
            <span className="text-lg font-bold text-slate-900">STOCK-HOME</span>
            <p className="mt-4 max-w-xs text-sm text-slate-500">
              High-speed financial management for inventory-based businesses.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Platform</h3>
            <ul className="mt-4 space-y-2 text-sm text-slate-600">
              <li><Link href="/dashboard" className="hover:text-slate-900">Dashboard</Link></li>
              <li><Link href="/deals" className="hover:text-slate-900">Deals</Link></li>
              <li><Link href="/reports" className="hover:text-slate-900">Reports</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">System</h3>
            <ul className="mt-4 space-y-2 text-sm text-slate-600">
              <li><Link href="/settings" className="hover:text-slate-900">Settings</Link></li>
              <li><Link href="/docs" className="hover:text-slate-900">Documentation</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-12 border-t pt-8 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} STOCK-HOME Financial. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
