import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Check } from 'lucide-react';
import { requireProfile, isStaff } from '@/lib/session';
import { eventRegistrations, getComments, getPost } from '@/lib/data';
import { PageHeader, Pill, Table } from '@/components/ui';
import { ImgPh } from '@/components/PublicBits';
import { RichText } from '@/components/RichText';
import { markAttendance, toggleRegistration } from '@/lib/actions';
import { fmtDate } from '@/lib/utils';

export default async function EventPage({ params }: { params: { id: string } }) {
  const me = await requireProfile();
  const e = await getPost(params.id, me);
  if (!e || e.type !== 'event') notFound();
  const regs = isStaff(me.role) ? await eventRegistrations(e.id) : [];
  const full = e.capacity != null && e.registered >= e.capacity;
  const paras = e.body.split('\n\n');
  const row = (k: string, v: string) => <div key={k} className="flex justify-between text-xs"><span className="text-muted">{k}</span><span className="font-medium text-ink">{v}</span></div>;
  void getComments;
  return (
    <>
      <PageHeader title={e.title} crumb="Events › Event details" backBtn={{ href: '/app/events', label: 'Back to Events' }} />
      <div className="grid gap-5 lg:grid-cols-[1fr_290px]">
        <div className="min-w-0">
          {e.cover_url ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={e.cover_url} alt="" className="h-auto max-h-[560px] w-full rounded-lg bg-surface2 object-contain" /> : <ImgPh dark label="Event cover image" className="h-[280px] w-full" />}
          <div className="mt-3 flex flex-wrap gap-1.5"><span className="badge">{fmtDate(e.event_date, { month: 'short', day: '2-digit', year: 'numeric' })}</span>{e.visibility === 'members' && <span className="badge-brand">Members only</span>}{e.registration_open && <span className="badge-outline">Registration open</span>}</div>
          <div className="mt-3 space-y-3 text-[13px] leading-relaxed text-muted">{paras.map((t, i) => { const lines = t.split('\n'); if (lines[0] === 'Schedule & program') return <div key={i} className="pt-2"><h2 className="mb-3 text-base font-semibold text-ink">Schedule & program</h2><ul className="space-y-2">{lines.slice(1).map((l, j) => { const [tm, ...r] = l.split(' – '); return <li key={j}><span className="mr-2">{tm}</span>{r.join(' – ')}</li>; })}</ul></div>; return <RichText key={i} text={t} />; })}</div>
        </div>
        <aside className="card self-start p-4">
          <h2 className="text-[15px] font-semibold">Registration</h2>
          <p className="mt-3 text-[11px] text-muted">{e.registered} / {e.capacity} registered</p>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-tint"><div className="h-full rounded-full bg-gradient-to-r from-brand to-brand-dark" style={{ width: `${Math.min(100, (e.registered / (e.capacity || 1)) * 100)}%` }} /></div>
          <div className="mt-4 space-y-2 border-b border-line pb-3.5">{row('Date', fmtDate(e.event_date, { month: 'long', day: 'numeric', year: 'numeric' }))}{row('Time', `${e.start_time} – ${e.end_time}`)}{row('Venue', e.venue || '')}</div>
          {e.registered_by_me ? (
            <form action={toggleRegistration} className="mt-3 space-y-3"><input type="hidden" name="post_id" value={e.id} /><input type="hidden" name="mode" value="cancel" />
              <div className="rounded-lg border border-brand bg-surface2 p-3"><p className="flex items-center gap-1.5 text-xs font-semibold"><Check size={12} />You are registered</p><p className="mt-1 text-[11px] text-muted">Confirmation sent to your notifications. A reminder will be sent before the event.</p></div>
              <button className="btn-secondary h-10 w-full text-xs">Cancel Registration</button></form>
          ) : !e.registration_open || full ? <button disabled className="btn-secondary mt-3 h-10 w-full text-xs">{full ? 'Event is full' : 'Registration closed'}</button> : (
            <form action={toggleRegistration} className="mt-3"><input type="hidden" name="post_id" value={e.id} /><input type="hidden" name="mode" value="register" /><button className="btn-primary h-10 w-full text-xs">Register for this event</button></form>
          )}
          <Link href={`/app/messages?with=${e.author?.id}`} className="mt-3 block text-center text-xs font-medium text-ink">Message Organizer</Link>
        </aside>
      </div>
      {isStaff(me.role) && (
        <section className="mt-8">
          <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-semibold">Registrants ({regs.length})</h2><Link href={`/app/content/${e.id}/edit`} className="btn-secondary btn-sm">Edit event</Link></div>
          <Table head={['Name', 'Student no.', 'Status', 'Attendance']} empty={!regs.length}>{regs.map((r) => <tr key={r.id}><td className="td font-medium">{r.user}</td><td className="td text-muted">{r.student_number}</td><td className="td"><Pill tone={r.status === 'attended' ? 'ok' : r.status === 'absent' ? 'bad' : 'brand'}>{r.status}</Pill></td><td className="td"><form action={markAttendance} className="flex gap-1.5"><input type="hidden" name="reg_id" value={r.id} /><input type="hidden" name="back" value={`/app/events/${e.id}`} /><button name="status" value="attended" className="btn-secondary btn-sm">Present</button><button name="status" value="absent" className="btn-secondary btn-sm">Absent</button></form></td></tr>)}</Table>
        </section>
      )}
    </>
  );
}
