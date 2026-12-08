import { notFound } from 'next/navigation';
import { requireRole } from '@/lib/session';
import { getPost } from '@/lib/data';
import { PageHeader } from '@/components/ui';
import { ContentForm } from '@/components/ContentForm';
export const metadata = { title: 'Edit Content' };
export default async function Edit({ params }: { params: { id: string } }) {
  const me = await requireRole(['officer', 'faculty', 'admin']);
  const post = await getPost(params.id, me);
  if (!post) notFound();
  return (<><PageHeader title="Edit content" back={{ href: '/app/content', label: 'Content Management' }} /><ContentForm post={post} userId={me.id} /></>);
}
