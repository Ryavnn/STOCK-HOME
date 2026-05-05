'use client';

import { deactivateEmployee } from '@/actions/authActions';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

export function UserList({ employees }: { employees: any[] }) {
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const handleDeactivate = async (id: string) => {
    if (confirm('Are you sure you want to deactivate this employee? They will be signed out immediately and cannot log in again.')) {
      setLoadingId(id);
      try {
        await deactivateEmployee(id);
      } catch (err) {
        alert('Failed to deactivate employee.');
      } finally {
        setLoadingId(null);
      }
    }
  };

  if (!employees.length) {
    return (
      <div className="py-10 text-center text-slate-500">
        No employees found. Create one to get started.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead className="text-xs text-slate-500 uppercase bg-slate-50">
          <tr>
            <th className="px-6 py-3 font-semibold">Name</th>
            <th className="px-6 py-3 font-semibold">Status</th>
            <th className="px-6 py-3 font-semibold">Joined Date</th>
            <th className="px-6 py-3 font-semibold text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {employees.map((emp) => (
            <tr key={emp.id} className="bg-white hover:bg-slate-50/50">
              <td className="px-6 py-4 font-medium text-slate-900">{emp.full_name}</td>
              <td className="px-6 py-4">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${emp.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                  {emp.is_active ? 'Active' : 'Inactive'}
                </span>
              </td>
              <td className="px-6 py-4 text-slate-500">
                {new Date(emp.created_at).toLocaleDateString()}
              </td>
              <td className="px-6 py-4 text-right">
                {emp.is_active && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 border-rose-200"
                    onClick={() => handleDeactivate(emp.id)}
                    disabled={loadingId === emp.id}
                  >
                    {loadingId === emp.id ? 'Deactivating...' : 'Deactivate'}
                  </Button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
