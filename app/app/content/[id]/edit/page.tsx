import { notFound } from 'next/navigation';
import { requireRole } from '@/lib/session';
import { getPost } from '@/lib/data';
import { ContentForm } from '@/components/ContentForm';
export const metadata = { title: 'Edit Content' };
export default async function Edit({ params }: { params: { id: string } }) {
  const me = await requireRole(['officer', 'faculty', 'admin']);
  const post = await getPost(params.id, me);
  if (!post) notFound();
  return <ContentForm post={post} userId={me.id} />;
}
