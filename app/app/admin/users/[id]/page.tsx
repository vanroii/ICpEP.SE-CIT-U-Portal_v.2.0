import { notFound } from 'next/navigation';
import { requireRole } from '@/lib/session';
import { getUser } from '@/lib/data';
import { PageHeader } from '@/components/ui';
import { UserForm } from '@/components/UserForm';
export const metadata = { title: 'Edit User Account' };
export default async function Edit({ params }: { params: { id: string } }) {
  await requireRole(['admin']);
  const u = await getUser(params.id); if (!u) notFound();
  return (<><PageHeader title="Edit User Account" sub="Update account details, assign or change the role and control access." /><UserForm user={u} /></>);
}
