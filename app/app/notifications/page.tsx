import { requireProfile } from '@/lib/session';
import { notificationsFor } from '@/lib/data';
import { markAllNotificationsRead, markNotificationRead } from '@/lib/actions';
import { Empty, PageHeader, UnderlineTabs } from '@/components/ui';
import { Pagination } from '@/components/PublicBits';
import { cn, fmtDate, stackNotifications, timeAgo } from '@/lib/utils';
export const metadata = { title: 'Notifications' };
const LABEL: Record<string, string> = { like: 'Like', event: 'Event', registration: 'Registration', announcement: 'Announcement', post: 'Post', message: 'Message', membership: 'Membership', general: 'Update' };
const stamp = (d: string) => (Date.now() - +new Date(d) < 24 * 3600_000 ? timeAgo(d) : Date.now() - +new Date(d) < 48 * 3600_000 ? 'Yesterday' : fmtDate(d, { month: 'short', day: '2-digit' }));
export default async function Notifications({ searchParams }: { searchParams: { tab?: string; page?: string } }) {
  const me = await requireProfile();
  const all = stackNotifications(await notificationsFor(me));
  const tab = searchParams.tab || 'all';
  const rows = all.filter((n) => tab === 'all' || (tab === 'unread' && !n.read) || (tab === 'events' && ['event', 'registration', 'announcement', 'post'].includes(n.kind)) || (tab === 'messages' && n.kind === 'message') || (tab === 'membership' && n.kind === 'membership'));
  const per = 7, pages = Math.max(1, Math.ceil(rows.length / per)), page = Math.min(pages, Math.max(1, +(searchParams.page || 1)));
  const slice = rows.slice((page - 1) * per, page * per);
  const unread = all.filter((n) => !n.read).length;
  return (
    <>
      <PageHeader title="Notifications" sub="New events, announcements, posts, messages and membership changes." actions={<form action={markAllNotificationsRead}><button className="btn-secondary">Mark all as read</button></form>} />
      <div className="mb-5 flex items-center justify-between gap-3">
        <UnderlineTabs current={tab} items={[['all', 'All'], ['unread', 'Unread'], ['events', 'Events'], ['messages', 'Messages'], ['membership', 'Membership']].map(([k, l]) => ({ key: k, label: l, href: `/app/notifications?tab=${k}` }))} />
        <span className="text-xs text-muted">{unread} unread</span>
      </div>
      {!slice.length ? <Empty title="You are all caught up" /> : (
        <ul className="card divide-y divide-line overflow-hidden border-brand/20">
          {slice.map((n) => (
            <li key={n.id} className={cn(!n.read && 'bg-tint/60')}>
              <form action={markNotificationRead} className="flex items-center gap-4 px-4 py-4">
                <input type="hidden" name="id" value={n.id} /><input type="hidden" name="link" value={n.link || ''} />
                <span aria-hidden className="h-[30px] w-[30px] shrink-0 rounded-lg border border-line bg-surface" />
                <div className="min-w-0 flex-1 leading-snug">
                  <p className="flex items-center gap-2"><span className="rounded-full bg-tint px-2.5 py-0.5 text-[11px] font-medium text-ink">{LABEL[n.kind] || 'Update'}</span><span className="text-[11px] text-muted">{stamp(n.created_at)}</span></p>
                  <p className={cn('mt-1 text-[15px] text-ink', n.read ? 'font-medium' : 'font-semibold')}>{n.title}</p>
                  {n.body && <p className="text-xs text-muted">{n.body}</p>}
                </div>
                <button className="btn-secondary btn-sm shrink-0">Open</button>
                <span className={cn('h-2 w-2 shrink-0 rounded-full', n.read ? 'bg-transparent' : 'bg-brand')} />
              </form>
            </li>
          ))}
        </ul>
      )}
      <div className="flex justify-center"><Pagination page={page} pages={pages} base="/app/notifications" params={{ tab: tab === 'all' ? undefined : tab }} /></div>
    </>
  );
}
