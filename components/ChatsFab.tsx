'use client';
import Link from 'next/link';
import { useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { Avatar } from './ui';
import { timeAgo } from '@/lib/utils';
import type { Message } from '@/lib/types';

export function ChatsFab({ messages, me }: { messages: Message[]; me: string }) {
  const [open, setOpen] = useState(false);
  const unread = messages.filter((m) => !m.read && m.to_id === me).length;
  // latest message per conversation partner
  const seen = new Set<string>();
  const threads = messages.filter((m) => { const k = m.from_id === me ? m.to_id : m.from_id; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 5);
  return (
    <div className="fixed bottom-5 right-5 z-40">
      {open && (
        <div className="mb-3 w-[340px] max-w-[calc(100vw-2.5rem)] overflow-hidden rounded-2xl border border-line bg-surface shadow-pop">
          <div className="brand-grad flex items-center justify-between px-4 py-3 text-white">
            <p className="text-sm font-semibold">Chats</p>
            <button aria-label="Close chats" onClick={() => setOpen(false)}><X size={16} /></button>
          </div>
          <ul className="max-h-72 divide-y divide-line overflow-y-auto">
            {threads.map((m) => {
              const other = m.from_id === me ? m.to : m.from; const oid = m.from_id === me ? m.to_id : m.from_id;
              return (
                <li key={m.id}>
                  <Link href={`/app/messages?with=${oid}`} onClick={() => setOpen(false)} className="flex items-center gap-3 px-4 py-3 hover:bg-surface2">
                    <Avatar name={other} size={36} dot />
                    <span className="min-w-0 flex-1"><span className="flex justify-between"><span className="truncate text-[13px] font-semibold">{other}</span><span className="text-[11px] text-faint">{timeAgo(m.created_at)}</span></span><span className="block truncate text-xs text-muted">{m.body}</span></span>
                    {!m.read && m.to_id === me && <span className="h-2 w-2 rounded-full bg-brand" />}
                  </Link>
                </li>
              );
            })}
            {!threads.length && <li className="px-4 py-8 text-center text-xs text-muted">No conversations yet.</li>}
          </ul>
          <Link href="/app/messages" onClick={() => setOpen(false)} className="block border-t border-line px-4 py-2.5 text-center text-xs font-medium text-brand-dark hover:bg-surface2 dark:text-brand-light">Open all chats</Link>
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
