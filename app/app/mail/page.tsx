import { requireRole } from '@/lib/session';
import { mailFor } from '@/lib/data';
import { MailList } from '@/components/MailList';
export const metadata = { title: 'Mail' };
export default async function MailPage({ searchParams }: { searchParams: { folder?: string; label?: string; tab?: string; page?: string } }) {
  const me = await requireRole(['officer', 'faculty']);
  const folder = searchParams.folder || 'inbox', label = searchParams.label || '';
  const rows = await mailFor(me, label ? 'inbox' : folder, label);
  return <MailList rows={rows} folder={folder} label={label} tab={searchParams.tab || 'Primary'} page={Math.max(1, +(searchParams.page || 1))} />;
}
