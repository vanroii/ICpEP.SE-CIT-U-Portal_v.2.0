import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { ImgPh, Wrap } from '@/components/PublicBits';
import { RichText } from '@/components/RichText';
import { getPost } from '@/lib/data';
import { getProfile } from '@/lib/session';
import { fmtDate } from '@/lib/utils';
export default async function Page({ params }: { params: { id: string } }) {
  const me = await getProfile();
  if (me) redirect(`/app/events/${params.id}`);
  const e = await getPost(params.id, null);
  if (!e || e.type !== 'event') notFound();
  const paras = e.body.split('\n\n');
  const rows: [string, string][] = [['Date', fmtDate(e.event_date, { month: 'long', day: 'numeric', year: 'numeric' })], ['Time', `${e.start_time} – ${e.end_time}`], ['Venue', e.venue || ''], ['Capacity', `${e.capacity ?? '—'} seats`], ['Organizer', 'ICpEP.SE CIT-U']];
  return (
    <Wrap className="py-5">
      <nav className="mb-5 text-xs text-muted"><Link href="/">Home</Link> <span className="mx-1">›</span> <Link href="/events" className="text-ink">Events</Link> <span className="text-ink">› {e.title}</span></nav>
      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <article className="min-w-0">
          {e.cover_url ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={e.cover_url} alt="" className="h-auto max-h-[560px] w-full rounded-lg bg-surface2 object-contain" /> : <ImgPh dark label="Event cover image" className="h-[320px] w-full" />}
          <div className="mt-4 flex flex-wrap gap-2"><span className="badge">{fmtDate(e.event_date, { month: 'short', day: 'numeric', year: 'numeric' })}</span>{e.visibility === 'members' && <span className="badge-brand">Members only</span>}{e.registration_open && <span className="badge-outline">Registration open</span>}</div>
          <h1 className="mt-4 text-[36px] font-bold leading-tight tracking-tight">{e.title}</h1>
          <div className="mt-4 space-y-3 text-sm leading-relaxed text-muted">
            {paras.map((t, i) => {
              const lines = t.split('\n');
              if (lines[0] === 'Schedule & program') return <div key={i} className="pt-4"><h2 className="mb-3 text-lg font-semibold text-ink">Schedule & program</h2><ul className="space-y-2">{lines.slice(1).map((l, j) => { const [tm, ...rest] = l.split(' – '); return <li key={j}><span className="mr-2">{tm}</span>{rest.join(' – ')}</li>; })}</ul></div>;
              return <RichText key={i} text={t} />;
            })}
          </div>
        </article>
        <aside className="self-start rounded-xl border border-line bg-surface p-5 shadow-card">
          <h2 className="mb-4 text-base font-semibold">Event details</h2>
          <dl className="space-y-3 border-b border-line pb-4 text-[13px]">{rows.map(([k, v]) => <div key={k} className="flex justify-between gap-4"><dt className="text-muted">{k}</dt><dd className="text-right text-ink">{v}</dd></div>)}</dl>
          <p className="mt-4 text-xs text-muted">{e.registered} / {e.capacity} registered</p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-tint"><div className="h-full rounded-full bg-gradient-to-r from-brand to-brand-dark" style={{ width: `${Math.min(100, ((e.registered || 0) / (e.capacity || 1)) * 100)}%` }} /></div>
          <p className="mt-4 rounded-lg bg-surface2 p-3 text-xs leading-relaxed text-ink">Log in to register for this event.{e.visibility === 'members' ? ' Members-only events also require an approved Member status.' : ''}</p>
          <Link href={`/login?next=/app/events/${e.id}`} className="btn-primary mt-4 h-11 w-full">Log In to Register</Link>
          <Link href="/register" className="btn-secondary mt-3 h-11 w-full">Create an Account</Link>
        </aside>
      </div>
    </Wrap>
  );
}
