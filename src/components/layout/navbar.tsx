"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { Menu, X } from "lucide-react"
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
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-slate-200 bg-slate-50/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 focus:outline-none"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <Link href="/" className="flex items-center space-x-2">
              <span className="text-xl font-black tracking-tighter text-slate-900">STOCK-HOME</span>
            </Link>
          </div>
          
          <div className="hidden md:flex md:items-center md:gap-1">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-all",
                  pathname === item.href
                    ? "bg-blue-50 text-blue-700 shadow-sm ring-1 ring-blue-100"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                {item.name}
              </Link>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Link href="/deals/new" className="hidden sm:block">
            <button className="rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-slate-800 active:scale-95">
              New Deal
            </button>
          </Link>
          <div className="h-8 w-8 rounded-full bg-slate-200 border border-slate-300" />
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-slate-50/95 backdrop-blur-md absolute w-full">
          <div className="space-y-1 px-4 pb-4 pt-2">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className={cn(
                  "block rounded-lg px-3 py-3 text-base font-medium transition-all",
                  pathname === item.href
                    ? "bg-blue-50 text-blue-700 shadow-sm ring-1 ring-blue-100"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                {item.name}
              </Link>
            ))}
            <div className="pt-2 sm:hidden">
              <Link href="/deals/new" onClick={() => setIsMobileMenuOpen(false)}>
                <button className="w-full rounded-full bg-slate-900 px-4 py-3 text-sm font-medium text-white transition-all hover:bg-slate-800 active:scale-95">
                  New Deal
                </button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}
