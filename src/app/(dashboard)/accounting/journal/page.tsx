import { JournalEntryForm } from '@/components/accounting/JournalEntryForm';

export default function JournalPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Journal Entries</h1>
        <p className="text-muted-foreground">Post manual adjustments or record non-standard transactions.</p>
      </div>
      
      <div className="max-w-4xl">
        <JournalEntryForm />
      </div>
    </div>
  );
}
