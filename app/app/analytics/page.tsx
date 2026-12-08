import { requireRole } from '@/lib/session';
import { analytics } from '@/lib/data';
import { PageHeader, Stat } from '@/components/ui';
export const metadata = { title: 'Analytics' };
export default async function Analytics() {
  await requireRole(['officer', 'faculty', 'admin']);
  const a = await analytics();
  const max = Math.max(1, ...a.byMonth);
  const split = a.students ? Math.round((a.members / a.students) * 100) : 0;
  return (
    <>
      <PageHeader title="Analytics" sub="Membership, event participation and engagement overview." />
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Stat label="Total members" value={a.totalMembers} /><Stat label="Event registrations" value={a.registrations} /><Stat label="Avg. participation" value={`${a.avgParticipation}%`} /><Stat label="Active users" value={a.activeUsers} /></div>
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <section className="card p-5"><h2 className="mb-4 text-sm font-semibold">Event registrations per month</h2>
          <div className="flex h-52 items-end gap-3">{a.byMonth.map((v, i) => <div key={i} className="flex flex-1 flex-col items-center gap-1.5"><span className="text-[10px] text-muted">{v}</span><div className="w-full rounded-t-md bg-gradient-to-t from-brand-dark to-brand" style={{ height: `${(v / max) * 100}%`, minHeight: 4 }} /><span className="text-[11px] text-faint">{a.monthLabels[i]}</span></div>)}</div></section>
        <section className="card p-5"><h2 className="mb-4 text-sm font-semibold">Members vs. non-members</h2>
          <div className="mx-auto h-36 w-36 rounded-full" style={{ background: `conic-gradient(#1B9BEF 0 ${split}%, var(--tint) ${split}% 100%)` }}><div className="relative left-1/2 top-1/2 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-surface text-lg font-bold">{split}%</div></div>
          <p className="mt-4 text-center text-xs text-muted">{a.members} members · {a.nonMembers} non-members</p></section>
      </div>
      <section className="card mt-6 p-5"><h2 className="mb-3 text-sm font-semibold">Top events by registrations</h2><ul className="space-y-3">{a.top.map((t) => <li key={t.title}><div className="mb-1 flex justify-between text-[13px]"><span>{t.title}</span><span className="text-muted">{t.n}</span></div><div className="h-2 rounded-full bg-tint"><div className="h-full rounded-full bg-gradient-to-r from-brand to-brand-dark" style={{ width: `${(t.n / (a.top[0]?.n || 1)) * 100}%` }} /></div></li>)}{!a.top.length && <li className="text-xs text-muted">No data yet.</li>}</ul></section>
    </>
  );
}
