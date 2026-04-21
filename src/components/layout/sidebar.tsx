import Link from "next/link"
import { cn } from "@/lib/utils"

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: "Home" },
  { name: "Deals", href: "/deals", icon: "Tag" },
  { name: "Payments", href: "/payments", icon: "CreditCard" },
  { name: "Expenses", href: "/expenses", icon: "Receipt" },
  { name: "Reports", href: "/reports", icon: "BarChart" },
]

export function Sidebar() {
  return (
    <div className="flex h-full w-64 flex-col border-r bg-slate-50/50">
      <div className="flex h-16 items-center border-b px-6">
        <span className="text-xl font-bold tracking-tight text-slate-900">STOCK-HOME</span>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-4">
        {navigation.map((item) => (
          <Link
            key={item.name}
            href={item.href}
            className={cn(
              "group flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-slate-200 hover:text-slate-900",
              item.name === "Dashboard" ? "bg-slate-200 text-slate-900" : "text-slate-600"
            )}
          >
            {item.name}
          </Link>
        ))}
      </nav>
      <div className="border-t p-4 text-xs text-slate-400">
        v0.1.0-alpha
      </div>
    </div>
  )
}
