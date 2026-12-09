import { requireRole } from '@/lib/session';
import { PageHeader } from '@/components/ui';
import { UserForm } from '@/components/UserForm';
export const metadata = { title: 'Create User Account' };
export default async function New() { await requireRole(['admin']); return (<><PageHeader title="Create User Account" sub="Create an account, assign a role and control access." /><UserForm /></>); }
