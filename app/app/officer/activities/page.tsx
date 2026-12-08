import { requireRole } from '@/lib/session';
import { listActivities, listMembers } from '@/lib/data';
import { PageHeader } from '@/components/ui';
import { ActivitiesView } from '@/components/ActivitiesView';
export const metadata = { title: 'Member Activities' };
export default async function Page({ searchParams }: { searchParams: { q?: string } }) {
  await requireRole(['officer', 'admin']);
  const [rows, members] = await Promise.all([listActivities(searchParams.q), listMembers()]);
  return (<><PageHeader title="Member Activities" sub="Record and review member participation." /><ActivitiesView rows={rows} members={members} q={searchParams.q} action="/app/officer/activities" canRecord /></>);
}
