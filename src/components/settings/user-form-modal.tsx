'use client';

import { useState } from 'react';
import { createEmployee } from '@/actions/authActions';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

export function UserFormModal() {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    
    const formData = new FormData(e.currentTarget);
    try {
      await createEmployee(
        formData.get('name') as string,
        formData.get('email') as string,
        formData.get('password') as string
      );
      setOpen(false);
    } catch (err: any) {
      setError(err.message || 'Failed to create employee');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-slate-900 hover:bg-slate-800 text-white rounded-xl">Add Employee</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add Employee</DialogTitle>
          <DialogDescription>
            Create a new employee account. They will be able to access the POS system.
          </DialogDescription>
        </DialogHeader>

        {error && (
          <div className="bg-rose-50 text-rose-700 p-3 rounded-md text-sm">
            {error}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4 pt-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Full Name</label>
            <input
              name="name"
              required
              className="w-full p-2 border border-slate-200 rounded-md focus:ring-2 focus:ring-slate-900 focus:outline-none"
              placeholder="John Doe"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Email</label>
            <input
              name="email"
              type="email"
              required
              className="w-full p-2 border border-slate-200 rounded-md focus:ring-2 focus:ring-slate-900 focus:outline-none"
              placeholder="john@example.com"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Password</label>
            <input
              name="password"
              type="password"
              required
              minLength={6}
              className="w-full p-2 border border-slate-200 rounded-md focus:ring-2 focus:ring-slate-900 focus:outline-none"
            />
          </div>
          <Button type="submit" className="w-full mt-4" disabled={isLoading}>
            {isLoading ? 'Creating...' : 'Create Account'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
