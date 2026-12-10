import Link from 'next/link';
import { toggleRegistration } from '@/lib/actions';
import { fmtDate } from '@/lib/utils';
import type { Post } from '@/lib/types';
import { ImgPh } from './PublicBits';

export function AppEventCard({ e }: { e: Post }) {
  const full = e.capacity != null && e.registered >= e.capacity;
  return (
    <div className="card overflow-hidden">
      {e.cover_url ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={e.cover_url} alt="" className="h-auto max-h-[360px] w-full bg-surface2 object-contain" /> : <ImgPh label="Event image" className="h-[120px]" />}
      <div className="space-y-2 p-3.5">
        <div className="flex flex-wrap gap-1.5"><span className="badge">{fmtDate(e.event_date, { month: 'short', day: '2-digit' })}</span>{e.visibility === 'members' && <span className="badge-brand">Members only</span>}</div>
        <Link href={`/app/events/${e.id}`} className="block text-[15px] font-semibold text-ink hover:text-brand-dark">{e.title}</Link>
        <p className="text-xs text-muted">Venue · {e.registered}/{e.capacity ?? '—'}</p>
        {e.registered_by_me ? <Link href={`/app/events/${e.id}`} className="btn-secondary h-9 w-full text-xs">Registered ✓</Link> : full || !e.registration_open ? <button disabled className="btn-secondary h-9 w-full text-xs opacity-100">{full ? 'Full' : 'Closed'}</button> : <form action={toggleRegistration}><input type="hidden" name="post_id" value={e.id} /><input type="hidden" name="mode" value="register" /><input type="hidden" name="back" value="/app/events" /><button className="btn-primary h-9 w-full text-xs">Register</button></form>}
      </div>
    </div>
  );
}
