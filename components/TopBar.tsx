'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Bell, Search } from 'lucide-react';
import { Avatar } from './ui';
import { ThemeToggle } from './Theme';
import { markAllNotificationsRead, markNotificationRead } from '@/lib/actions';
import { stackNotifications, timeAgo } from '@/lib/utils';
import type { Notification } from '@/lib/types';

export function TopBar({ name, avatar, notifications }: { name: string; avatar?: string | null; notifications: Notification[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const stacked = stackNotifications(notifications);
  const unread = notifications.filter((n) => !n.read).length;
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-surface/90 px-4 backdrop-blur sm:px-8">
      <form action="/app/search" className="relative ml-12 max-w-md flex-1 lg:ml-0">
        <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
        <input name="q" placeholder="Search posts and people…" className="input rounded-full bg-surface2 pl-9" />
      </form>
      <div className="ml-auto flex items-center gap-3">
        <ThemeToggle />
        <div ref={ref} className="relative">
          <button aria-label="Notifications" onClick={() => setOpen((o) => !o)} className="relative flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface2 text-ink hover:bg-tint">
            <Bell size={16} />
            {unread > 0 && <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-brand ring-2 ring-surface" />}
          </button>
          {open && (
            <div className="absolute right-0 mt-2 w-[360px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-line bg-surface shadow-pop">
              <div className="flex items-center justify-between px-4 py-3">
                <p className="text-[15px] font-semibold text-ink">Notifications</p>
                <form action={markAllNotificationsRead}><button className="text-xs text-muted hover:text-ink">Mark all as read</button></form>
              </div>
              <ul className="max-h-[340px] divide-y divide-line overflow-y-auto border-t border-line">
                {stacked.slice(0, 6).map((n) => (
                  <li key={n.id} className={n.read ? '' : 'bg-tint/60'}>
                    <form action={markNotificationRead}>
                      <input type="hidden" name="id" value={n.id} /><input type="hidden" name="link" value={n.link || ''} />
                      <button className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-surface2">
                        <span className="h-9 w-9 shrink-0 rounded-full bg-gradient-to-br from-navy to-brand" />
                        <span className="min-w-0 flex-1 leading-snug"><span className={`block truncate text-[13px] text-ink ${n.read ? 'font-medium' : 'font-bold'}`}>{n.title}</span>{n.body && <span className="block truncate text-xs text-muted">{n.body}</span>}</span>
                        <span className="flex shrink-0 items-center gap-2 text-[11px] text-muted">{timeAgo(n.created_at)}<span className={`h-1.5 w-1.5 rounded-full ${n.read ? 'bg-transparent' : 'bg-brand'}`} /></span>
                      </button>
                    </form>
                  </li>
                ))}
                {!stacked.length && <li className="px-4 py-8 text-center text-xs text-muted">You are all caught up.</li>}
              </ul>
              <Link href="/app/notifications" onClick={() => setOpen(false)} className="block border-t border-line px-4 py-3 text-center text-[13px] font-medium text-ink hover:bg-surface2">View all notifications</Link>
            </div>
          )}
        </div>
        <Link href="/app/profile" aria-label="Profile"><Avatar name={name} src={avatar} size={34} /></Link>
      </div>
    </header>
  );
}
