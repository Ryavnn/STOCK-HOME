import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

export function MetricCard({ title, value, description, icon: Icon, trend }: any) {
  return (
    <Card variant="soft" className="border-slate-200">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-bold text-slate-600 uppercase tracking-wider">{title}</CardTitle>
        {Icon && <Icon className="h-4 w-4 text-slate-400" />}
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-extrabold tracking-tight text-slate-900">{value}</div>
        <p className="mt-1 text-sm font-medium text-slate-600">
          {trend && (
            <span className={cn(
              "mr-1 rounded px-1 py-0.5",
              trend.startsWith("+") ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
            )}>
              {trend}
            </span>
          )}
          {description}
        </p>
      </CardContent>
    </Card>
  )
}
