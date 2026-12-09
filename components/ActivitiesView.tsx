import Link from 'next/link';
import { Search } from 'lucide-react';
import { recordActivity } from '@/lib/actions';
import { AutoSelect } from './AutoSelect';
import { Pagination } from './PublicBits';
import { cn, fmtDate } from '@/lib/utils';
import type { Activity, Profile } from '@/lib/types';

const th = 'px-4 py-2.5 text-left text-xs font-semibold text-ink';
const STATUSES = ['Attended', 'Registered', 'Absent', 'Volunteer'];
export const partPill = (p: string) => cn('rounded-full px-2.5 py-0.5 text-[11px]', p === 'Attended' ? 'bg-brand text-white' : p === 'Absent' ? 'border border-line text-ink' : 'bg-tint text-ink');

export function ActivitiesView({ rows, members, base, q, activity = 'all', status = 'all', page = 1, sel, isNew, readOnly }: { rows: Activity[]; members: Profile[]; base: string; q?: string; activity?: string; status?: string; page?: number; sel?: string; isNew?: boolean; readOnly?: boolean }) {
  const acts = Array.from(new Set(rows.map((r) => r.activity)));
  const filtered = rows.filter((r) => (activity === 'all' || r.activity === activity) && (status === 'all' || r.participation === status));
  const per = 4, pages = Math.max(1, Math.ceil(filtered.length / per)), cur = Math.min(page, pages);
  const slice = filtered.slice((cur - 1) * per, cur * per);
  const picked = isNew ? undefined : filtered.find((r) => r.id === sel) || slice[0];
  const qs = (extra = '') => `${base}?${new URLSearchParams({ ...(q ? { q } : {}), activity, status }).toString()}${extra}`;
  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <form className="flex flex-1 flex-wrap gap-3">
          <div className="relative w-full max-w-[280px]"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" /><input name="q" defaultValue={q} placeholder="Search member..." className="input w-full pl-9" /></div>
          <AutoSelect name="activity" value={activity} className="input w-[180px]" options={[['all', 'Activity: All'], ...acts.map((a) => [a, a] as [string, string])]} />
          <AutoSelect name="status" value={status} className="input w-[160px]" options={[['all', 'Status: All'], ...STATUSES.map((a) => [a, a] as [string, string])]} />
        </form>
        {!readOnly && <Link href={qs('&new=1')} className="btn-primary">+ Record Activity</Link>}
      </div>
      <div className={readOnly ? '' : 'grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_580px]'}>
        <div className="overflow-hidden rounded-xl border border-line bg-surface">
          <table className="w-full text-[13px]"><thead className="bg-tint"><tr><th className={th}>Member</th><th className={th}>Activity / event</th><th className={th}>Date</th><th className={th}>Participation</th>{!readOnly && <th className={th}>Action</th>}</tr></thead>
            <tbody className="divide-y divide-line">{slice.map((a) => (
              <tr key={a.id} className={cn(picked?.id === a.id && 'bg-tint/50')}><td className="px-4 py-3">{a.member}</td><td className="px-4 py-3">{a.activity}</td><td className="whitespace-nowrap px-4 py-3">{fmtDate(a.date, { month: 'short', day: '2-digit' })}</td><td className="px-4 py-3"><span className={partPill(a.participation)}>{a.participation}</span></td>
                {!readOnly && <td className="px-4 py-3"><Link href={qs(`&sel=${a.id}`)} className="btn-secondary btn-sm">Update</Link></td>}</tr>))}
              {!slice.length && <tr><td colSpan={5} className="px-4 py-10 text-center text-xs text-muted">Nothing to show yet.</td></tr>}</tbody></table>
        </div>
        {!readOnly && <aside className="card p-6">
          <form action={recordActivity} className="space-y-4">
            <input type="hidden" name="back" value={qs()} />
            {picked && <input type="hidden" name="id" value={picked.id} />}
            <h2 className="text-[17px] font-bold text-ink">{isNew ? 'Record activity' : 'Update participation'}</h2>
            <div><label className="mb-1 block text-xs text-muted">Member</label>
              {picked ? <input value={picked.member} readOnly className="input w-full" /> : <select name="member" required className="input w-full">{members.map((m) => <option key={m.id} value={m.id}>{m.full_name}</option>)}</select>}</div>
            <div><label className="mb-1 block text-xs text-muted">Activity</label>
              {picked ? <select name="activity" defaultValue={picked.activity} className="input w-full">{acts.map((a) => <option key={a}>{a}</option>)}</select> : <input name="activity" required placeholder="Tech talk series" className="input w-full" />}</div>
            {isNew && <div><label className="mb-1 block text-xs text-muted">Date</label><input type="date" name="date" className="input w-full" /></div>}
            <div><label className="mb-1 block text-xs text-muted">Participation status</label><select name="participation" defaultValue={picked?.participation || 'Attended'} className="input w-full">{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div>
            <div><label className="mb-1 block text-xs text-muted">Notes</label><textarea name="notes" rows={3} placeholder="Optional" className="input w-full" /></div>
            <button className="w-full rounded-xl bg-charcoal px-4 py-3 text-sm font-semibold text-white hover:opacity-90">Save Update</button>
          </form>
        </aside>}
      </div>
      <div className="flex justify-center"><Pagination page={cur} pages={pages} base={base} params={{ q, activity: activity === 'all' ? undefined : activity, status: status === 'all' ? undefined : status }} /></div>
    </>
  );
}
