import Link from 'next/link';
import { ArrowUp, Check } from 'lucide-react';
import { requireProfile } from '@/lib/session';
import { listApplications, listPosts } from '@/lib/data';
import { Feed } from '@/components/Feed';
import { saveContent } from '@/lib/actions';
import { Avatar } from '@/components/ui';
import { cn, fmtDate } from '@/lib/utils';

export const metadata = { title: 'Home' };
const chips = [['all', 'All'], ['event', 'Events'], ['news', 'News'], ['announcement', 'Announcements'], ['post', 'Posts']];

export default async function Home({ searchParams }: { searchParams: { type?: string; open?: string } }) {
  const me = await requireProfile();
  const type = searchParams.type || 'all';
  const staff = me.role === 'officer' || me.role === 'faculty';
  const all = await listPosts(me, { type });
  const events = (await listPosts(me, { events: true })).sort((a, b) => (a.event_date || '').localeCompare(b.event_date || ''));
  const memberEvents = events.filter((e) => e.visibility === 'members');
  const pendingN = me.role === 'faculty' ? (await listApplications('pending')).length : 0;
  const pending = me.role === 'officer' ? (await listApplications('pending')).slice(0, 2) : [];
  const evRow = (e: (typeof events)[number], sub: string) => (
    <li key={e.id}><Link href={`/app/events/${e.id}`} className="flex items-center gap-2.5"><span className="h-4 w-4 shrink-0 rounded border border-line bg-surface" /><span className="min-w-0 flex-1 leading-tight"><span className="block truncate text-xs font-semibold">{e.title.split(':')[0]} · {fmtDate(e.event_date, { month: 'short', day: '2-digit' })}</span><span className="text-[10px] text-muted">{sub}</span></span>{!e.registered_by_me && <span className="h-1.5 w-1.5 rounded-full bg-brand" />}</Link></li>
  );
  const card = 'card p-4';
  return (
    <div>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div><h1 className="text-[26px] font-bold tracking-tight">Home</h1><p className="mt-1 text-xs text-muted">Latest posts from ICpEP.SE CIT-U. Scroll for more.</p></div>
        {me.role === 'member' && <span className="badge-brand mt-2"><Check size={10} className="mr-1" />ICpEP Member</span>}
      </div>
      <div className="grid gap-5 lg:grid-cols-[1fr_296px]">
        <div className="min-w-0">
          {me.role === 'non_member' && (
            <div className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-brand bg-surface2 px-4 py-3"><div><p className="text-[13px] font-semibold">You are not yet an ICpEP member</p><p className="text-[11px] text-muted">Apply to unlock member-only events and content.</p></div><Link href="/app/membership" className="btn-primary btn-sm shrink-0">Apply for Membership</Link></div>
          )}
          {staff && (
            <form action={saveContent} className={cn(card, 'mb-4 space-y-3')}>
              <input type="hidden" name="intent" value="published" /><input type="hidden" name="visibility" value="public" />
              <div className="flex items-center gap-3"><Avatar name={me.full_name} src={me.avatar_url} size={32} /><input name="title" required placeholder="Share an event, news, post or announcement…" className="h-9 flex-1 rounded-full bg-surface2 px-4 text-xs outline-none placeholder:text-faint focus:ring-2 focus:ring-brand/30" /></div>
              <div className="flex flex-wrap items-center gap-2">
                <Link href="/app/content/new" className="flex h-[52px] w-[52px] flex-col items-center justify-center gap-0.5 rounded-md border border-line text-[10px] text-ink hover:bg-surface2"><span aria-hidden>▣</span>Photo</Link>
                {[['event', 'Event'], ['news', 'News'], ['post', 'Post'], ['announcement', 'Announcement']].map(([v, l], i) => <label key={v} className="chip cursor-pointer has-[:checked]:border-transparent has-[:checked]:bg-brand has-[:checked]:text-white"><input type="radio" name="type" value={v} defaultChecked={i === 2} className="sr-only" />{l}</label>)}
                <button className="btn-primary btn-sm ml-auto px-5">Publish</button>
              </div>
            </form>
          )}
          <div className="mb-4 flex flex-wrap gap-1.5">{chips.map(([k, l]) => <Link key={k} href={`/app/home${k === 'all' ? '' : '?type=' + k}`} className={cn('rounded-full border border-line bg-surface px-2.5 py-1 text-[10px] font-medium text-ink', type === k && 'border-transparent bg-brand text-white')}>{l}</Link>)}</div>
          <Feed initial={all.slice(0, 5)} type={type} scope="home" me={{ id: me.id, name: me.full_name, avatar: me.avatar_url }} staff={staff} openFirst={searchParams.open === '1'} />
        </div>
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          {me.role === 'non_member' && <div className={card}><h2 className="text-[13px] font-semibold">My membership</h2><p className="mt-2 text-xs">Status: Non-Member</p><Link href="/app/membership" className="btn-primary mt-3 w-full text-xs">Apply for Membership</Link></div>}
          {me.role === 'member' && <div className={card}><h2 className="text-[13px] font-semibold">My membership</h2><p className="mt-2 flex items-center justify-center gap-1 rounded bg-gradient-to-r from-brand to-brand-dark py-1 text-[10px] font-medium text-white"><Check size={10} />ICpEP Member</p><p className="mt-2 text-[11px] text-muted">Member since {fmtDate(me.created_at, { month: 'long', year: 'numeric' })}</p></div>}
          {me.role === 'officer' && <div className={card}><div className="mb-3 flex items-center justify-between"><h2 className="text-[13px] font-semibold">Pending applications</h2><Link href="/app/officer/masterlist" className="text-[11px] font-medium">Open →</Link></div><ul className="divide-y divide-line">{pending.map((a) => <li key={a.id} className="flex items-center justify-between py-2 text-xs">{a.name}<Link href="/app/officer/masterlist" className="btn-primary btn-sm px-3 py-1 text-[10px]">Review</Link></li>)}</ul><p className="mt-2 text-[10px] text-muted">{pending.length ? '4 waiting' : 'None waiting'}</p></div>}
          {me.role === 'faculty' && <div className={card}><div className="mb-3 flex items-center justify-between"><h2 className="text-[13px] font-semibold">Organization activity</h2><Link href="/app/faculty/activities" className="text-[11px] font-medium">Open →</Link></div><ul className="space-y-3 divide-y divide-line [&>li]:pt-3 first:[&>li]:pt-0"><li className="flex items-center gap-2.5"><span className="h-4 w-4 shrink-0 rounded border border-line bg-surface" /><span className="min-w-0 flex-1 leading-tight"><span className="block truncate text-xs font-semibold">Event published: {events[0]?.title.split(':')[0] || 'Tech talk series'}</span><span className="text-[10px] text-muted">2h ago</span></span><span className="h-1.5 w-1.5 rounded-full bg-brand" /></li><li className="flex items-center gap-2.5"><span className="h-4 w-4 shrink-0 rounded border border-line bg-surface" /><span className="min-w-0 flex-1 leading-tight"><span className="block truncate text-xs font-semibold">{pendingN} membership applications pending</span><span className="text-[10px] text-muted">Officers</span></span></li></ul></div>}
          {me.role === 'member' ? (
            <div className={card}><div className="mb-3 flex items-center justify-between"><h2 className="text-[13px] font-semibold">Member-only events</h2><Link href="/app/events" className="text-[11px] font-medium">All events →</Link></div><ul className="space-y-3 divide-y divide-line [&>li]:pt-3 first:[&>li]:pt-0">{memberEvents.slice(0, 2).map((e) => evRow(e, e.registered_by_me ? 'Registered' : 'Register'))}</ul></div>
          ) : (
            <div className={card}><div className="mb-3 flex items-center justify-between"><h2 className="text-[13px] font-semibold">Upcoming events</h2><Link href="/app/events" className="text-[11px] font-medium">{staff ? 'Manage →' : 'All events →'}</Link></div><ul className="space-y-3 divide-y divide-line [&>li]:pt-3 first:[&>li]:pt-0">{events.slice(0, 2).map((e) => evRow(e, staff ? `${e.registered} registered` : e.visibility === 'members' ? 'Members only' : e.registered_by_me ? 'Registered' : 'Register'))}</ul></div>
          )}
          {staff && <div className={card}><h2 className="mb-3 text-[13px] font-semibold">Quick actions</h2><div className="space-y-2">{me.role === 'faculty' ? <Link href="/app/faculty/officers" className="btn-primary w-full text-xs">Assign an Officer</Link> : <Link href="/app/content/new" className="btn-primary w-full text-xs">+ Create Event</Link>}{me.role === 'officer' ? <Link href="/app/officer/masterlist?tab=upload" className="btn-secondary w-full text-xs">Upload Member Masterlist</Link> : <Link href="/app/faculty/masterlist" className="btn-secondary w-full text-xs">Upload Student Masterlist</Link>}<Link href="/app/mail/compose" className="btn-secondary w-full text-xs">{me.role === 'officer' ? 'Compose Mail to Faculty' : 'Compose Mail to Officer'}</Link></div></div>}
          {searchParams.open === '1' && <a href="#top" className="btn-secondary w-full text-xs"><ArrowUp size={12} /> Back to top</a>}
        </aside>
      </div>
    </div>
  );
}
