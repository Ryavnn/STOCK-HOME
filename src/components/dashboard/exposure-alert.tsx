import { AlertTriangle } from "lucide-react" // I'll hope lucide-react works now or I'll fix it if it doesn't
import { cn } from "@/lib/utils"

export function ExposureAlert({ amount, count }: any) {
  if (amount <= 0) return null

  return (
    <div className="flex items-center gap-4 rounded-xl border border-rose-100 bg-rose-50/50 p-4 text-rose-900">
      <div className="rounded-full bg-rose-200 p-2 text-rose-600">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5"
        >
          <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
          <path d="M12 9v4" />
          <path d="M12 17h.01" />
        </svg>
      </div>
      <div className="flex-1">
        <p className="text-sm font-semibold">High Cash Exposure Warning</p>
        <p className="text-xs opacity-80">
          You have KES {amount.toLocaleString()} exposed across {count} active deals.
        </p>
      </div>
    </div>
  )
}
