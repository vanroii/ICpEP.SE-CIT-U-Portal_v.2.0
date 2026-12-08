import { requireRole } from '@/lib/session';
import { PageHeader } from '@/components/ui';
import { ContentForm } from '@/components/ContentForm';
export const metadata = { title: 'New Content' };
export default async function New() {
  const me = await requireRole(['officer', 'faculty', 'admin']);
  return (<><PageHeader title="Create content" back={{ href: '/app/content', label: 'Content Management' }} /><ContentForm userId={me.id} /></>);
}
