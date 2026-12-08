import { requireRole } from '@/lib/session';
import { PageHeader } from '@/components/ui';
import { UserForm } from '@/components/UserForm';
export const metadata = { title: 'Create User' };
export default async function New() { await requireRole(['admin']); return (<div className="mx-auto max-w-3xl"><PageHeader title="Create user" back={{ href: '/app/admin/users', label: 'User management' }} /><UserForm /></div>); }
