import Link from 'next/link';
import { Search } from 'lucide-react';
import { Empty } from '@/components/ui';
import { EventCard, PageBand, Pagination, Wrap } from '@/components/PublicBits';
import { Calendar } from '@/components/Calendar';
import { listPosts } from '@/lib/data';
import { cn, defaultMonth, isPastEvent } from '@/lib/utils';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Events' };
const PER = 6;
export default async function Events({ searchParams }: { searchParams: { month?: string; show?: string; view?: string; day?: string; q?: string; members?: string; page?: string; from?: string; to?: string } }) {
  const show = searchParams.show || 'all';
  const all = (await listPosts(null, { events: true, q: searchParams.q })).sort((a, b) => (a.event_date || '').localeCompare(b.event_date || ''));
  const month = searchParams.month || defaultMonth(all);
  const filtered = all.filter((e) =>
    (show === 'past' ? isPastEvent(e) : show === 'upcoming' ? !isPastEvent(e) : true) &&
    (searchParams.members ? e.visibility === 'members' : true) &&
    (!searchParams.from || (e.event_date || '') >= searchParams.from) &&
    (!searchParams.to || (e.event_date || '') <= searchParams.to)
  );
  const ordered = show === 'past' ? [...filtered].reverse() : filtered;
  const page = Math.max(1, Number(searchParams.page) || 1), pages = Math.max(1, Math.ceil(ordered.length / PER));
  const rows = ordered.slice((page - 1) * PER, page * PER);
  return (
    <>
      <PageBand title="Events" sub="Browse upcoming and past organization events. Log in to register.">
        <form className="mt-5 flex flex-wrap items-center gap-3">
          <div className="relative w-full max-w-[243px]"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" /><input name="q" defaultValue={searchParams.q} placeholder="Search events…" className="input pl-9" /></div>
          <select name="category" className="input w-[180px]" defaultValue=""><option value="">Category</option><option>Tech talk</option><option>Workshop</option><option>Assembly</option></select>
          <input type="date" name="from" defaultValue={searchParams.from} aria-label="From" className="input w-[160px]" />
          <label className="flex items-center gap-2 text-xs"><input type="checkbox" name="members" value="1" defaultChecked={!!searchParams.members} className="accent-brand" /> Members-only events</label>
          <button className="btn-secondary btn-sm">Apply</button>
        </form>
      </PageBand>
      <Wrap className="py-8">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-2xl font-bold">Events calendar</h2>
          <div className="flex gap-5 border-b border-line">{[['all', 'All'], ['upcoming', 'Upcoming'], ['past', 'Past']].map(([k, l]) => <Link key={k} href={k === 'all' ? '/events' : `/events?show=${k}`} className={cn('-mb-px border-b-2 px-1 pb-2 text-xs', show === k ? 'border-brand font-semibold text-ink' : 'border-transparent text-muted')}>{l}</Link>)}</div>
        </div>
        <Calendar events={filtered} month={month} view={searchParams.view || 'month'} day={searchParams.day} base="/events" extra={{ show: show === 'all' ? undefined : show, q: searchParams.q, members: searchParams.members }} />
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{rows.map((e) => <EventCard key={e.id} e={e} href={`/events/${e.id}`} />)}</div>
        {!rows.length && <Empty title="No events found" />}
        <Pagination page={page} pages={pages} base="/events" params={{ show: show === 'all' ? undefined : show, q: searchParams.q, members: searchParams.members }} />
      </Wrap>
    </>
  );
}
