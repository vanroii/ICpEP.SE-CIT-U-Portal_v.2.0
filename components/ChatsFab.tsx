'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { timeAgo } from '@/lib/utils';
import type { Message } from '@/lib/types';

export function ChatsFab({ messages, me }: { messages: Message[]; me: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  if (pathname?.startsWith('/app/messages')) return null;
  const unread = messages.filter((m) => !m.read && m.to_id === me).length;
  // latest message per conversation partner
  const seen = new Set<string>();
  const threads = messages.filter((m) => { const k = m.from_id === me ? m.to_id : m.from_id; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 5);
  return (
    <div className="fixed bottom-5 right-5 z-40">
      {open && (
        <div className="mb-3 w-[358px] max-w-[calc(100vw-2.5rem)] overflow-hidden rounded-2xl border border-line bg-surface shadow-pop">
          <div className="flex items-center justify-between bg-gradient-to-r from-charcoal to-brand px-4 py-3.5 text-white">
            <p className="text-[15px] font-bold">Chats</p>
            <Link href="/app/messages?new=1" onClick={() => setOpen(false)} className="text-xs text-brand-light hover:text-white">New message</Link>
          </div>
          <div className="px-3.5 py-2.5"><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search chats..." className="w-full rounded-full bg-tint px-4 py-2 text-xs text-ink outline-none placeholder:text-muted" /></div>
          <ul className="max-h-72 overflow-y-auto">
            {threads.filter((m) => (m.from_id === me ? m.to : m.from).toLowerCase().includes(q.toLowerCase())).map((m) => {
              const other = m.from_id === me ? m.to : m.from; const oid = m.from_id === me ? m.to_id : m.from_id; const unreadRow = !m.read && m.to_id === me;
              return (
                <li key={m.id} className={unreadRow ? 'bg-tint/60' : ''}>
                  <Link href={`/app/messages?with=${oid}`} onClick={() => setOpen(false)} className="flex items-center gap-3 px-4 py-3 hover:bg-surface2">
                    <span className="h-10 w-10 shrink-0 rounded-full bg-gradient-to-br from-navy to-brand" />
                    <span className="min-w-0 flex-1 leading-snug"><span className={`block truncate text-[13px] text-ink ${unreadRow ? 'font-bold' : 'font-medium'}`}>{other}</span><span className="block truncate text-xs text-muted">{m.body}</span></span>
                    <span className="flex shrink-0 items-center gap-2 text-[11px] text-muted">{timeAgo(m.created_at)}<span className={`h-1.5 w-1.5 rounded-full ${unreadRow ? 'bg-brand' : 'bg-transparent'}`} /></span>
                  </Link>
                </li>
              );
            })}
            {!threads.length && <li className="px-4 py-8 text-center text-xs text-muted">No conversations yet.</li>}
          </ul>
          <Link href="/app/messages" onClick={() => setOpen(false)} className="block border-t border-line px-4 py-3 text-center text-[13px] font-medium text-ink hover:bg-surface2">Open all chats</Link>
        </div>
      )}
      <div className="flex justify-end">
        <button onClick={() => setOpen((o) => !o)} className="btn-primary h-11 gap-2 rounded-full px-5 shadow-pop">
          <MessageCircle size={17} /> Chats
          {unread > 0 && <span className="rounded-full bg-white px-1.5 text-[10px] font-bold text-charcoal">{unread}</span>}
        </button>
      </div>
    </div>
  );
}
