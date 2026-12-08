import Link from 'next/link';
import { Search } from 'lucide-react';
import { requireProfile } from '@/lib/session';
import { listPosts } from '@/lib/data';
import { PageHeader, Empty } from '@/components/ui';
import { Pagination } from '@/components/PublicBits';
import { AppEventCard } from '@/components/AppEventCard';
import { Calendar } from '@/components/Calendar';
import { toggleRegistration } from '@/lib/actions';
import { cn, defaultMonth, fmtDate } from '@/lib/utils';
export const metadata = { title: 'Events' };
const PER = 6;
export default async function Events({ searchParams }: { searchParams: { month?: string; show?: string; view?: string; day?: string; sel?: string; q?: string; page?: string } }) {
  const me = await requireProfile();
  const show = searchParams.show || 'upcoming';
  const all = (await listPosts(me, { events: true, q: searchParams.q })).sort((a, b) => (a.event_date || '').localeCompare(b.event_date || ''));
  const month = searchParams.month || defaultMonth(all);
  const today = new Date().toISOString().slice(0, 10);
  const list = show === 'past' ? all.filter((e) => (e.event_date || '') < today).reverse() : show === 'registered' ? all.filter((e) => e.registered_by_me) : all;
  const page = Math.max(1, Number(searchParams.page) || 1), pages = Math.max(1, Math.ceil(list.length / PER));
  const rows = list.slice((page - 1) * PER, page * PER);
  const sel = searchParams.sel || all.find((e) => e.event_date?.startsWith(month))?.event_date || `${month}-01`;
  const dayEvents = all.filter((e) => e.event_date === sel);
  const coming = all.filter((e) => (e.event_date || '') > sel).slice(0, 3);
  const full = (e: (typeof all)[number]) => e.capacity != null && e.registered >= e.capacity;
  return (
    <>
      <PageHeader title="Events" sub="Browse and register for organization events." />
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <form className="flex flex-wrap items-center gap-2.5"><div className="relative w-[240px]"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" /><input name="q" defaultValue={searchParams.q} placeholder="Search events…" className="input pl-9" /></div><select className="input w-[200px]" defaultValue=""><option value="">Category</option><option>Tech talk</option><option>Workshop</option><option>Assembly</option></select><input type="date" aria-label="Date range" className="input w-[160px]" /></form>
        <div className="flex gap-6 border-b border-line">{[['upcoming', 'Upcoming'], ['registered', 'Registered'], ['past', 'Past']].map(([k, l]) => <Link key={k} href={`/app/events?show=${k}`} className={cn('-mb-px border-b-2 px-1 pb-2 text-xs', show === k ? 'border-brand font-semibold text-ink' : 'border-transparent text-muted')}>{l}</Link>)}</div>
      </div>
      <div className="grid gap-5 lg:grid-cols-[1fr_290px]">
        <Calendar events={all} month={month} view={searchParams.view || 'month'} day={searchParams.day} select sel={sel} extra={{ show: show === 'upcoming' ? undefined : show, q: searchParams.q }} />
        <aside className="card self-start p-4">
          <h2 className="text-[15px] font-semibold">{fmtDate(sel, { weekday: 'long', month: 'short', day: 'numeric' })}</h2>
          {dayEvents.map((e) => (
            <div key={e.id} className="mt-3 rounded-lg border border-line p-3"><span className="badge">{e.start_time}</span><Link href={`/app/events/${e.id}`} className="mt-2 block text-[13px] font-semibold">{e.title.split(':').slice(-1)[0].trim() === e.title ? e.title : e.title.split(':')[0]}</Link><p className="mt-1 text-[11px] text-muted">{e.venue} · {e.registered}/{e.capacity} registered</p>
              {e.registered_by_me ? <Link href={`/app/events/${e.id}`} className="btn-secondary mt-3 h-9 w-full text-xs">Registered ✓</Link> : full(e) ? <button disabled className="btn-secondary mt-3 h-9 w-full text-xs">Full</button> : <form action={toggleRegistration}><input type="hidden" name="post_id" value={e.id} /><input type="hidden" name="mode" value="register" /><input type="hidden" name="back" value="/app/events" /><button className="btn-primary mt-3 h-9 w-full text-xs">Register</button></form>}</div>
          ))}
          <p className="mt-3 border-b border-line pb-3 text-[11px] text-muted">{dayEvents.length ? 'No other events on this day.' : 'No events on this day.'}</p>
          <h3 className="mt-3 text-[13px] font-semibold">Coming up</h3>
          <ul className="mt-2 space-y-1.5 text-[11px] text-muted">{coming.map((e) => <li key={e.id}><Link href={`/app/events?sel=${e.event_date}&month=${e.event_date?.slice(0, 7)}`}>{fmtDate(e.event_date, { month: 'short', day: '2-digit' })} · {e.title}{e.visibility === 'members' ? ' (members only)' : ''}</Link></li>)}</ul>
        </aside>
      </div>
      <h2 className="mb-4 mt-8 text-lg font-bold">{show === 'past' ? 'Past events' : show === 'registered' ? 'Registered events' : 'Upcoming events'}</h2>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{rows.map((e) => <AppEventCard key={e.id} e={e} />)}</div>
      {!rows.length && <Empty title="No events to show" />}
      <div className="flex justify-center"><Pagination page={page} pages={pages} base="/app/events" params={{ show: show === 'upcoming' ? undefined : show, q: searchParams.q }} /></div>
    </>
  );
}
