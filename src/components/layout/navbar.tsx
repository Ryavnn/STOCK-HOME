"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

const navigation = [
  { name: "Dashboard", href: "/dashboard" },
  { name: "POS", href: "/deals" },
  { name: "Bookkeeping", href: "/bookkeeping" },
  { name: "Accounting", href: "/accounting" },
  { name: "Cash Flow", href: "/cashflow" },
  { name: "AI Ingestor", href: "/ingest" },
  { name: "Inventory", href: "/inventory" },
  { name: "Pricing", href: "/settings/pricing" },
]

export function Navbar() {
  const pathname = usePathname()

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center space-x-2">
            <span className="text-xl font-bold tracking-tight text-slate-900">STOCK-HOME</span>
          </Link>
          
          <div className="hidden md:flex md:items-center md:gap-1">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  pathname === item.href
                    ? "bg-slate-100 text-slate-900"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                {item.name}
              </Link>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Link href="/deals/new">
            <button className="rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-slate-800 active:scale-95">
              New Deal
            </button>
          </Link>
          <div className="h-8 w-8 rounded-full bg-slate-200 border border-slate-300" />
        </div>
      </div>
    </nav>
  )
}
