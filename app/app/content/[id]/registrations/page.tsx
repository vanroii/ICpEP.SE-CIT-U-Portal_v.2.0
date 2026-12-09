import { notFound } from 'next/navigation';
import { Search } from 'lucide-react';
import { requireRole } from '@/lib/session';
import { eventRegistrations, getPost } from '@/lib/data';
import { markAttendance, setRegistrationOpen } from '@/lib/actions';
import { PageHeader } from '@/components/ui';
import { Pagination } from '@/components/PublicBits';
import { cn, fmtDate } from '@/lib/utils';
export const metadata = { title: 'Event Registrations' };
const th = 'px-4 py-2.5 text-left text-xs font-semibold text-ink';
export default async function Page({ params, searchParams }: { params: { id: string }; searchParams: { q?: string; page?: string } }) {
  const me = await requireRole(['officer', 'faculty', 'admin']);
  const e = await getPost(params.id, me);
  if (!e || e.type !== 'event') notFound();
  const all = await eventRegistrations(e.id);
  const q = searchParams.q || '';
  const rows = all.filter((r) => !q || ((r.user || '') + (r.student_number || '')).toLowerCase().includes(q.toLowerCase()));
  const members = all.filter((r) => r.user_role !== 'Non-Member').length, non = all.length - members, attended = all.filter((r) => r.status === 'attended').length;
  const registered = Math.max(e.registered, all.length), nonShown = e.registered > all.length ? Math.round(e.registered * 1 / 3) : non, memShown = e.registered > all.length ? e.registered - nonShown : members;
  const per = 4, pages = Math.max(1, Math.ceil(rows.length / per)), page = Math.min(pages, Math.max(1, +(searchParams.page || 1)));
  const base = `/app/content/${e.id}/registrations`;
  const stat = (a: string, b: string | number, c: string) => <div className="card p-5"><p className="text-xs text-muted">{a}</p><p className="mt-1 text-[30px] font-bold leading-tight text-ink">{b}</p><p className="mt-1 text-xs text-muted">{c}</p></div>;
  return (
    <>
      <PageHeader title="Event Registrations" sub={`${e.title} · participant list and attendance.`} backBtn={{ href: '/app/content', label: 'Back to Content' }} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stat('Registered', registered, `of ${e.capacity ?? '∞'} seats`)}{stat('Members', memShown, 'Member status')}{stat('Non-Members', nonShown, 'Student status')}{stat('Attended', attended, 'Mark on event day')}
      </div>
      <div className="mt-5 flex items-center justify-between gap-3">
        <form className="relative w-full max-w-[300px]"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" /><input name="q" defaultValue={q} placeholder="Search participant..." className="input w-full pl-9" /></form>
        <form action={setRegistrationOpen}><input type="hidden" name="id" value={e.id} /><input type="hidden" name="back" value={base} /><input type="hidden" name="open" value={e.registration_open ? '0' : '1'} /><button className="btn-secondary px-5">{e.registration_open ? 'Close Registration' : 'Reopen Registration'}</button></form>
      </div>
      <div className="mt-5 overflow-hidden rounded-xl border border-line bg-surface">
        <table className="w-full text-[13px]"><thead className="bg-tint"><tr><th className={th}>Participant</th><th className={th}>Student no.</th><th className={th}>Status</th><th className={th}>Registered</th><th className={th}>Attendance</th></tr></thead>
          <tbody className="divide-y divide-line">{rows.slice((page - 1) * per, page * per).map((r) => { const present = r.status === 'attended'; return (
            <tr key={r.id}><td className="px-4 py-3">{r.user}</td><td className="px-4 py-3">{r.student_number}</td>
              <td className="px-4 py-3"><span className={cn('rounded-full px-2.5 py-0.5 text-[11px]', r.user_role === 'Non-Member' ? 'bg-tint text-ink' : 'bg-brand text-white')}>{r.user_role === 'Non-Member' ? 'Non-Member' : 'Member'}</span></td>
              <td className="px-4 py-3">{r.registered_at ? fmtDate(r.registered_at, { month: 'short', day: '2-digit' }) : '—'}</td>
              <td className="px-4 py-3"><form action={markAttendance}><input type="hidden" name="reg_id" value={r.id} /><input type="hidden" name="back" value={base} /><button name="status" value={present ? 'registered' : 'attended'} className="flex items-center gap-2 text-[13px] text-ink"><span className={cn('flex h-4 w-4 items-center justify-center rounded border text-[10px] leading-none', present ? 'border-brand text-brand' : 'border-brand/60 text-transparent')}>✓</span>Present</button></form></td></tr>); })}
            {!rows.length && <tr><td colSpan={5} className="px-4 py-10 text-center text-xs text-muted">No participants found.</td></tr>}</tbody></table>
      </div>
      <div className="flex justify-center"><Pagination page={page} pages={pages} base={base} params={{ q }} /></div>
    </>
  );
}
