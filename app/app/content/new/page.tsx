import { requireRole } from '@/lib/session';
import { ContentForm } from '@/components/ContentForm';
export const metadata = { title: 'Create Content' };
export default async function New() {
  const me = await requireRole(['officer', 'faculty', 'admin']);
  return <ContentForm userId={me.id} />;
}
