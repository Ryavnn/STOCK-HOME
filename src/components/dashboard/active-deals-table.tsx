import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

const statusStyles: any = {
  inquiry: "outline",
  quoted: "secondary",
  confirmed: "default",
  sourcing: "secondary",
  ready: "default",
  delivered: "default",
  closed: "default",
  cancelled: "destructive",
}

export function ActiveDealsTable({ deals }: any) {
  return (
    <div className="rounded-md border overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[100px]">Deal ID</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Amount</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {deals.map((deal: any) => (
            <TableRow key={deal.id}>
              <TableCell className="font-medium">{deal.id.slice(0, 8)}</TableCell>
              <TableCell>{deal.customer_name || "N/A"}</TableCell>
              <TableCell>
                <Badge variant={statusStyles[deal.status] || "outline"}>
                  {deal.status}
                </Badge>
              </TableCell>
              <TableCell className="text-right font-mono">
                KES {deal.quoted_price?.toLocaleString()}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
