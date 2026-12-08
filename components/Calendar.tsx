import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn, fmtDate } from '@/lib/utils';
import type { Post } from '@/lib/types';

const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function Calendar({ events, month, base = '/app/events', view = 'month', day, extra = {}, select, sel }: { events: Post[]; month: string; base?: string; view?: string; day?: string; extra?: Record<string, string | undefined>; select?: boolean; sel?: string }) {
  const [y, m] = month.split('-').map(Number);
  const first = new Date(y, m - 1, 1);
  const label = first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const q = (o: Record<string, string>) => { const p = new URLSearchParams(Object.entries({ ...extra, view, sel: select ? sel : undefined, ...o }).filter(([, v]) => v && v !== 'month') as [string, string][]); const s = p.toString(); return s ? `${base}?${s}` : base; };
  const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  const today = new Date(); const todayS = ymd(today);
  const byDay: Record<string, Post[]> = {};
  events.forEach((e) => { if (e.event_date) (byDay[e.event_date] ||= []).push(e); });

  // visible cells
  let cells: Date[];
  if (view === 'week') {
    const anchor = day ? new Date(day + 'T00:00:00') : (key(today) === month ? today : first);
    const start = new Date(anchor); start.setDate(anchor.getDate() - anchor.getDay());
    cells = Array.from({ length: 7 }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return d; });
  } else {
    const start = new Date(y, m - 1, 1 - first.getDay());
    const total = Math.ceil((first.getDay() + new Date(y, m, 0).getDate()) / 7) * 7;
    cells = Array.from({ length: total }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
  }
  const prevM = new Date(y, m - 2, 1), nextM = new Date(y, m, 1);
  const prevHref = view === 'week' ? q({ day: ymd(new Date(cells[0].getTime() - 7 * 864e5)), month: key(new Date(cells[0].getTime() - 7 * 864e5)) }) : q({ month: key(prevM) });
  const nextHref = view === 'week' ? q({ day: ymd(new Date(cells[6].getTime() + 864e5)), month: key(new Date(cells[6].getTime() + 864e5)) }) : q({ month: key(nextM) });
  const monthEvents = events.filter((e) => e.event_date?.startsWith(month)).sort((a, b) => (a.event_date || '').localeCompare(b.event_date || ''));
  const seg = (v: string, l: string, i: number, n: number) => <Link key={v} href={q({ view: v, month })} className={cn('border border-line px-3.5 py-1.5 text-xs', i === 0 && 'rounded-l-md', i === n - 1 && 'rounded-r-md', view === v ? 'border-brand bg-brand text-white' : 'bg-surface text-ink hover:bg-surface2')}>{l}</Link>;

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <Link aria-label="Previous" href={prevHref} className="flex h-8 w-8 items-center justify-center rounded-md border border-line bg-surface hover:bg-surface2"><ChevronLeft size={14} /></Link>
          <h3 className="min-w-[150px] text-center text-lg font-semibold">{view === 'week' ? `${fmtDate(ymd(cells[0]), { month: 'short', day: 'numeric' })} – ${fmtDate(ymd(cells[6]), { month: 'short', day: 'numeric', year: 'numeric' })}` : label}</h3>
          <Link aria-label="Next" href={nextHref} className="flex h-8 w-8 items-center justify-center rounded-md border border-line bg-surface hover:bg-surface2"><ChevronRight size={14} /></Link>
          <Link href={q({ month: key(today), day: todayS })} className="rounded-md border border-line bg-surface px-3.5 py-1.5 text-xs hover:bg-surface2">Today</Link>
        </div>
        <div className="flex">{[['month', 'Month'], ['week', 'Week'], ['list', 'List']].map(([v, l], i) => seg(v, l, i, 3))}</div>
      </div>

      {view === 'list' ? (
        <ul className="divide-y divide-line border-t border-line">
          {monthEvents.map((e) => <li key={e.id}><Link href={`${base}/${e.id}`} className="flex items-center gap-4 px-5 py-3 hover:bg-surface2"><span className="w-24 text-xs text-muted">{fmtDate(e.event_date, { month: 'short', day: 'numeric' })} · {e.start_time}</span><span className="text-[13px] font-medium">{e.title}</span>{e.visibility === 'members' && <span className="badge-brand ml-auto">Members only</span>}</Link></li>)}
          {!monthEvents.length && <li className="px-5 py-10 text-center text-xs text-muted">No events this month.</li>}
        </ul>
      ) : (
        <div className="overflow-x-auto">
          <div className="min-w-[640px]">
            <div className="grid grid-cols-7 border-y border-line bg-tint/50 dark:bg-surface3">{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <div key={d} className="py-1.5 text-center text-[11px] font-medium text-muted">{d}</div>)}</div>
            <div className="grid grid-cols-7">
              {cells.map((d, i) => {
                const s = ymd(d), evs = byDay[s] || [], other = view !== 'week' && d.getMonth() !== m - 1;
                return (
                  <div key={i} className={cn('border-b border-r border-line p-2 [&:nth-child(7n)]:border-r-0', view === 'week' ? 'min-h-[220px]' : 'min-h-[92px]', other ? 'bg-surface2/70 text-faint' : sel === s || (!sel && evs.length && !select) ? 'bg-surface3/70' : evs.length ? 'bg-surface2/50' : 'bg-surface')}>
                    {select ? <Link href={q({ sel: s, month: key(d) })} className={cn('inline-flex h-5 min-w-5 items-center justify-center rounded-full text-[11px]', s === todayS ? 'bg-brand font-bold text-white' : other ? 'text-faint' : 'text-ink hover:bg-tint')}>{d.getDate()}</Link> : <span className={cn('inline-flex h-5 min-w-5 items-center justify-center rounded-full text-[11px]', s === todayS ? 'bg-brand font-bold text-white' : other ? 'text-faint' : 'text-ink')}>{d.getDate()}</span>}
                    <div className="mt-1 space-y-1">
                      {evs.map((e) => <Link key={e.id} href={select ? q({ sel: s, month: key(d) }) : `${base}/${e.id}`} className={cn('block truncate rounded px-1.5 py-1 text-[10px] font-medium', e.visibility === 'members' ? 'bg-gradient-to-r from-brand to-brand-dark text-white' : 'bg-tint text-ink')}>{e.title.split(':')[0]}</Link>)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-5 px-5 py-3 text-[11px] text-muted">
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-tint" />Public event</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-brand-dark" />Members-only event</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-brand" />Today</span>
        <span>Click a day or an event to see details.</span>
      </div>
    </div>
  );
}
