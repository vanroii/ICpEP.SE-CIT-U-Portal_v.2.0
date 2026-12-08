import Link from 'next/link';
import { requireProfile } from '@/lib/session';
import { messagesFor, searchUsers, getUser } from '@/lib/data';
import { sendMessage, markMessageRead, deleteMessage } from '@/lib/actions';
import { Avatar, PageHeader, UnderlineTabs } from '@/components/ui';
import { cn, fmtDate } from '@/lib/utils';

export const metadata = { title: 'Messages' };
const initials = (n: string) => n.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
const when = (d: string) => { const t = new Date(d), n = new Date(); const day = (x: Date) => x.toDateString();
  if (day(t) === day(n)) return t.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  const y = new Date(n); y.setDate(n.getDate() - 1); if (day(t) === day(y)) return 'Yesterday';
  return fmtDate(d, { month: 'short', day: '2-digit' }); };

export default async function Messages({ searchParams }: { searchParams: { tab?: string; id?: string; new?: string; to?: string; q?: string; with?: string } }) {
  const me = await requireProfile();
  const all = [...(await messagesFor(me))].sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at));
  const tab = searchParams.tab || 'inbox';
  const list = all.filter((m) => tab === 'sent' ? m.from_id === me.id : m.to_id === me.id && (tab !== 'unread' || !m.read));
  const composing = searchParams.new === '1' || !!searchParams.with;
  const toId = searchParams.to || searchParams.with;
  const sel = all.find((m) => m.id === searchParams.id) || list[0];
  const other = sel ? (sel.from_id === me.id ? { id: sel.to_id, name: sel.to } : { id: sel.from_id, name: sel.from }) : null;
  const found = searchParams.q ? await searchUsers(searchParams.q, me.id) : [];
  const toUser = toId ? await getUser(toId) : null;
  const tabHref = (k: string) => `/app/messages?tab=${k}`;
  return (
    <>
      <PageHeader title="Messages" sub="Direct messages with officers, faculty and members." actions={<Link href="/app/messages?new=1" className="btn-primary">+ New Message</Link>} />
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,420px)_1fr]">
        <div className="card overflow-hidden">
          <div className="px-3 pt-2"><UnderlineTabs current={tab} items={[{ key: 'inbox', label: 'Inbox', href: tabHref('inbox') }, { key: 'sent', label: 'Sent', href: tabHref('sent') }, { key: 'unread', label: 'Unread', href: tabHref('unread') }]} /></div>
          <ul className="mt-2 divide-y divide-line border-t border-line">
            {list.map((m) => { const who = tab === 'sent' ? m.to : m.from; const unread = !m.read && m.to_id === me.id; return (
              <li key={m.id}><Link href={`/app/messages?tab=${tab}&id=${m.id}`} className={cn('flex gap-3 px-4 py-3 hover:bg-surface2', sel?.id === m.id && 'bg-tint')}>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-navy to-brand text-[11px] font-semibold text-white">{initials(who)}</span>
                <span className="min-w-0 flex-1 text-[13px] leading-snug">
                  <span className="flex items-center justify-between gap-2"><span className={cn('truncate', unread ? 'font-bold' : 'font-medium')}>{who}</span><span className="flex shrink-0 items-center gap-2 text-[11px] text-muted">{when(m.created_at)}{unread && <span className="h-1.5 w-1.5 rounded-full bg-brand" />}</span></span>
                  <span className={cn('block truncate', unread ? 'font-bold' : 'font-medium')}>{m.subject || '(no subject)'}</span>
                  <span className="block truncate text-xs text-muted">{m.body}</span>
                </span>
              </Link></li>
            ); })}
            {!list.length && <li className="px-4 py-10 text-center text-xs text-muted">No messages here.</li>}
          </ul>
        </div>

        <div className="card p-6">
          {sel && other ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
                <div className="min-w-0"><h2 className="text-[22px] font-bold leading-tight text-ink">{sel.subject || '(no subject)'}</h2><p className="mt-1 text-xs text-muted">{sel.from_id === me.id ? `To ${sel.to}` : `From ${sel.from}`} · {fmtDate(sel.created_at, { month: 'short', day: '2-digit' })}, {new Date(sel.created_at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</p></div>
                <div className="flex gap-2"><a href="#reply" className="btn-secondary btn-sm">Reply</a><form action={deleteMessage}><input type="hidden" name="id" value={sel.id} /><button className="btn-secondary btn-sm">Delete</button></form></div>
              </div>
              <p className="border-b border-line py-5 text-sm leading-relaxed text-muted">{sel.body}</p>
              {!sel.read && sel.to_id === me.id && <form action={markMessageRead} className="pt-3"><input type="hidden" name="id" value={sel.id} /><button className="text-xs text-brand-dark underline dark:text-brand-light">Mark as read</button></form>}
              <form action={sendMessage} id="reply" className="space-y-3 pt-5">
                <input type="hidden" name="to" value={other.id} /><input type="hidden" name="subject" value={`Re: ${(sel.subject || '').replace(/^Re: /, '')}`} /><input type="hidden" name="back" value={`/app/messages?tab=${tab}&id=${sel.id}`} />
                <textarea name="body" required rows={3} placeholder="Write a reply..." className="input w-full" />
                <button className="w-full rounded-xl bg-charcoal px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90">Send Reply</button>
              </form>
            </>
          ) : <p className="py-16 text-center text-sm text-muted">Select a message to read it.</p>}
        </div>
      </div>
      {composing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-charcoal via-navy to-brand p-4">
          <div className="w-full max-w-[600px] rounded-2xl bg-surface p-7 shadow-card">
            <div className="flex justify-end"><Link href="/app/messages" aria-label="Close" className="text-2xl leading-none text-brand-light hover:text-brand">×</Link></div>
            <form action={sendMessage} className="space-y-4">
              <input type="hidden" name="to" value={toId || ''} /><input type="hidden" name="back" value="/app/messages?tab=sent" />
              <div>
                <label className="mb-1 block text-xs text-muted">To</label>
                {toId ? (
                  <div className="flex items-center justify-between rounded-xl border border-line px-3.5 py-2.5 text-sm"><span>{toUser?.full_name || 'Selected recipient'}</span><Link href="/app/messages?new=1" className="text-xs text-brand-dark dark:text-brand-light">Change</Link></div>
                ) : (
                  <>
                    <input name="q" form="find" defaultValue={searchParams.q} placeholder="Search a user by name or student number" className="input w-full" />
                    {found.length > 0 && <ul className="mt-1 overflow-hidden rounded-xl border border-line">{found.map((u) => <li key={u.id}><Link href={`/app/messages?new=1&q=${encodeURIComponent(searchParams.q || '')}&to=${u.id}`} className="flex items-center gap-3 px-3 py-2 hover:bg-tint"><Avatar name={u.name} size={28} /><span className="text-[13px]"><span className="block font-medium">{u.name}</span><span className="text-[11px] text-muted">{u.sub}</span></span></Link></li>)}</ul>}
                  </>
                )}
              </div>
              <div><label className="mb-1 block text-xs text-muted">Subject</label><input name="subject" placeholder="Message subject" className="input w-full" /></div>
              <div><label className="mb-1 block text-xs text-muted">Message</label><textarea name="body" required rows={6} placeholder="Write your message..." className="input w-full" /></div>
              <div className="flex gap-3"><Link href="/app/messages" className="btn-secondary px-6">Cancel</Link><button disabled={!toId} className="btn-primary disabled:opacity-50">Send Message</button></div>
            </form>
            <form id="find" className="hidden"><input type="hidden" name="new" value="1" /></form>
          </div>
        </div>
      )}
    </>
  );
}
