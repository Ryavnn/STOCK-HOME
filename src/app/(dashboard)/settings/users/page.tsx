import { getEmployees } from '@/actions/authActions';
import { UserFormModal } from '@/components/settings/user-form-modal';
import { UserList } from '@/components/settings/user-list';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export default async function UsersSettingsPage() {
  const employees = await getEmployees();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">User Management</h2>
          <p className="text-slate-500 mt-2">Manage employee access and roles.</p>
        </div>
        <UserFormModal />
      </div>

      <Card className="border-0 shadow-sm bg-white">
        <CardHeader>
          <CardTitle>Employees</CardTitle>
          <CardDescription>
            Active and inactive employee accounts. Employees can only access POS and Stock levels.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <UserList employees={employees || []} />
        </CardContent>
      </Card>
    </div>
  );
}
