import { Search } from 'lucide-react';
import { requireRole } from '@/lib/session';
import { analytics, orgActivities } from '@/lib/data';
import { PageHeader, UnderlineTabs } from '@/components/ui';
import { Pagination } from '@/components/PublicBits';
import { StatCard } from '@/components/Bars';
import { fmtDate } from '@/lib/utils';
export const metadata = { title: 'Organization Activities' };
export default async function Page({ searchParams }: { searchParams: { tab?: string; q?: string; page?: string } }) {
  await requireRole(['faculty', 'admin']);
  const tab = searchParams.tab || 'all', q = (searchParams.q || '').toLowerCase();
  const [all, a] = await Promise.all([orgActivities(), analytics()]);
  let rows = all;
  const map: Record<string, string> = { events: 'Event', posts: 'Post', announcements: 'Announcement', activities: 'Member Activity' };
  if (map[tab]) rows = rows.filter((r) => r.type === map[tab]);
  if (q) rows = rows.filter((r) => (r.title + r.owner).toLowerCase().includes(q));
  const per = 5, pages = Math.max(1, Math.ceil(rows.length / per)), cur = Math.min(+(searchParams.page || 1), pages);
  const slice = rows.slice((cur - 1) * per, cur * per);
  const t = (k: string, l: string) => ({ key: k, label: l, href: `/app/faculty/activities?tab=${k}` });
  const th = 'px-4 py-3 text-left text-xs font-semibold text-ink';
  return (
    <>
      <PageHeader title="Organization Activities" sub="Read-only view of events, posts, announcements and member activities." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Events" value={a.events} sub="This school year" /><StatCard title="Posts & announcements" value={a.posts} sub="Published" /><StatCard title="Member activities" value={214} sub="Recorded" /><StatCard title="Pending applications" value={a.pending} sub="Awaiting officers" />
      </div>
      <div className="mb-5 mt-6 flex flex-wrap items-end justify-between gap-3">
        <UnderlineTabs current={tab} items={[t('all', 'All'), t('events', 'Events'), t('posts', 'Posts'), t('announcements', 'Announcements'), t('activities', 'Member Activities')]} />
        <form className="relative w-full max-w-[280px]"><input type="hidden" name="tab" value={tab} /><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" /><input name="q" defaultValue={searchParams.q} placeholder="Search activities..." className="input w-full pl-9" /></form>
      </div>
      <div className="card overflow-x-auto"><table className="w-full min-w-[680px] text-[13px]"><thead className="bg-tint"><tr><th className={th}>Activity</th><th className={th}>Type</th><th className={th}>Owner</th><th className={th}>Date</th><th className={th}>Status</th></tr></thead>
        <tbody className="divide-y divide-line">{slice.map((r) => (
          <tr key={r.type + r.id}><td className="px-4 py-3.5">{r.title}</td><td className="px-4 py-3.5">{r.type}</td><td className="px-4 py-3.5">{r.owner}</td><td className="px-4 py-3.5">{r.date ? fmtDate(r.date, { month: 'short', day: '2-digit' }) : '—'}</td>
            <td className="px-4 py-3.5">{r.status === 'Published' ? <span className="badge-brand">Published</span> : <span className="badge">{r.status}</span>}</td></tr>))}
          {!slice.length && <tr><td colSpan={5} className="px-4 py-10 text-center text-xs text-muted">Nothing to show.</td></tr>}</tbody></table></div>
      <div className="flex justify-center"><Pagination page={cur} pages={pages} base="/app/faculty/activities" params={{ tab, q: searchParams.q }} /></div>
    </>
  );
}
