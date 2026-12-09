import { requireRole } from '@/lib/session';
import { listActivities, listMembers } from '@/lib/data';
import { PageHeader } from '@/components/ui';
import { ActivitiesView } from '@/components/ActivitiesView';
export const metadata = { title: 'Member Activities' };
export default async function Page({ searchParams }: { searchParams: { q?: string; activity?: string; status?: string; page?: string; sel?: string; new?: string } }) {
  await requireRole(['officer', 'admin']);
  const [rows, members] = await Promise.all([listActivities(searchParams.q), listMembers()]);
  return (<><PageHeader title="Member Activities" sub="View and update member participation in organization activities." /><ActivitiesView rows={rows} members={members} base="/app/officer/activities" q={searchParams.q} activity={searchParams.activity} status={searchParams.status} page={+(searchParams.page || 1)} sel={searchParams.sel} isNew={searchParams.new === '1'} /></>);
}
