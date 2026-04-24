import { AccountingNav } from "@/components/accounting/AccountingNav";

export default function AccountingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col space-y-2">
      <AccountingNav />
      {children}
    </div>
  );
}
