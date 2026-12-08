import { requireRole } from '@/lib/session';
import { listActivities } from '@/lib/data';
import { PageHeader } from '@/components/ui';
import { ActivitiesView } from '@/components/ActivitiesView';
export const metadata = { title: 'Organization Activities' };
export default async function Page({ searchParams }: { searchParams: { q?: string } }) {
  await requireRole(['faculty', 'admin']);
  return (<><PageHeader title="Organization Activities" sub="Monitor member participation across the organization." /><ActivitiesView rows={await listActivities(searchParams.q)} members={[]} q={searchParams.q} action="/app/faculty/activities" canRecord={false} /></>);
}
