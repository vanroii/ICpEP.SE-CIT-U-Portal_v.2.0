import { notFound } from 'next/navigation';
import { requireRole } from '@/lib/session';
import { getUser } from '@/lib/data';
import { PageHeader } from '@/components/ui';
import { UserForm } from '@/components/UserForm';
export const metadata = { title: 'Edit User & Role' };
export default async function Edit({ params }: { params: { id: string } }) {
  await requireRole(['admin']);
  const u = await getUser(params.id); if (!u) notFound();
  return (<div className="mx-auto max-w-3xl"><PageHeader title={`Edit ${u.full_name}`} back={{ href: '/app/admin/users', label: 'User management' }} /><UserForm user={u} /></div>);
}
