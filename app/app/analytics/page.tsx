import { requireRole } from '@/lib/session';
import { analytics } from '@/lib/data';
import { PageHeader } from '@/components/ui';
import { Bars } from '@/components/Bars';
export const metadata = { title: 'Analytics' };

export default async function Analytics() {
  await requireRole(['officer', 'faculty', 'admin']);
  const a = await analytics();
  const stat = (t: string, v: string | number, s: string) => <div className="card p-5"><p className="text-xs text-muted">{t}</p><p className="mt-1 text-[30px] font-bold leading-tight text-ink">{v}</p><p className="mt-1 text-xs text-muted">{s}</p></div>;
  const rows: [string, number][] = [['Events published', a.events], ['Posts & announcements', a.posts], ['Comments', a.comments], ['Messages sent', a.messages]];
  return (
    <>
      <PageHeader title="Analytics" sub="Summarized statistics computed from system records." actions={<select className="input w-[200px]" aria-label="School year" defaultValue="2025"><option value="2025">School year 2025–2026</option><option value="2024">School year 2024–2025</option></select>} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stat('Total members', a.totalMembers, 'Member')}{stat('Non-Members', a.nonMembers, 'Registered students')}{stat('Event registrations', a.registrations, 'This school year')}{stat('Avg. participation', `${a.avgParticipation}%`, 'Attended / registered')}
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Bars title="Members vs Non-Members by year level" values={a.byYear} labels={a.yearLabels} />
        <Bars title="Event registrations per month" values={a.byMonth} labels={a.monthLabels} />
        <Bars title="Event participation (attended)" values={a.partic} labels={a.particLabels} />
        <section className="card p-5"><h2 className="text-[17px] font-bold text-ink">Organization activity</h2>
          <div className="mt-3 overflow-hidden rounded-xl border border-line"><table className="w-full text-[13px]"><thead className="bg-tint"><tr><th className="px-4 py-2.5 text-left text-xs font-semibold">Activity</th><th className="px-4 py-2.5 text-left text-xs font-semibold">Count</th></tr></thead>
            <tbody className="divide-y divide-line">{rows.map(([k, v]) => <tr key={k}><td className="px-4 py-3">{k}</td><td className="px-4 py-3">{v}</td></tr>)}</tbody></table></div></section>
      </div>
    </>
  );
}
