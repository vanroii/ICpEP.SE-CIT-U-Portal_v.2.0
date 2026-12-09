import Link from 'next/link';
import { ChevronLeft, ChevronRight, MoreVertical, Paperclip, RefreshCw, Star } from 'lucide-react';
import { mailFlag } from '@/lib/actions';
import { cn } from '@/lib/utils';
import type { Mail } from '@/lib/types';

export const mailStamp = (d: string) => {
  const t = new Date(d), n = new Date(), y = new Date(n); y.setDate(n.getDate() - 1);
  if (t.toDateString() === n.toDateString()) return t.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  if (t.toDateString() === y.toDateString()) return 'Yesterday';
  return t.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
};
const TABS = ['Primary', 'Approvals', 'Reports'];
export function MailList({ rows, folder, label, tab, page }: { rows: Mail[]; folder: string; label: string; tab: string; page: number }) {
  const shown = tab === 'Primary' ? rows : rows.filter((m) => m.label === tab);
  const per = 16, total = shown.length, start = (page - 1) * per, slice = shown.slice(start, start + per);
  const q = (o: Record<string, string>) => `/app/mail?${new URLSearchParams({ ...(label ? { label } : { folder }), ...o }).toString()}`;
  const newCount = rows.filter((m) => m.label === 'Approvals' && !m.read).length;
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="flex items-center gap-4 border-b border-line px-4 py-3">
        <span className="h-4 w-4 rounded border border-line" /><Link href={q({ tab })} aria-label="Refresh" className="text-ink"><RefreshCw size={16} /></Link><MoreVertical size={16} />
        <span className="ml-auto text-xs text-muted">{total ? `${start + 1}–${Math.min(total, start + per)} of ${total}` : '0 of 0'}</span>
        <Link href={q({ tab, page: String(Math.max(1, page - 1)) })} aria-label="Newer" className="text-ink"><ChevronLeft size={18} /></Link>
        <Link href={q({ tab, page: String(start + per < total ? page + 1 : page) })} aria-label="Older" className="text-ink"><ChevronRight size={18} /></Link>
      </div>
      <div className="flex border-b border-line px-3">{TABS.map((t) => <Link key={t} href={q({ tab: t })} className={cn('-mb-px border-b-2 px-5 py-3 text-[13px]', tab === t ? 'border-brand font-bold text-ink' : 'border-transparent text-muted hover:text-ink')}>{t}{t === 'Approvals' && newCount > 0 && ` · ${newCount} new`}</Link>)}</div>
      {!slice.length ? <p className="px-4 py-14 text-center text-sm text-muted">Nothing here.</p> : (
        <ul className="divide-y divide-line">{slice.map((m) => (
          <li key={m.id} className={cn('flex h-11 items-center gap-3 px-4 hover:bg-surface2', !m.read && 'bg-surface')}>
            <span className="h-4 w-4 shrink-0 rounded border border-line" />
            <form action={mailFlag}><input type="hidden" name="id" value={m.id} /><input type="hidden" name="back" value={q({ tab })} /><input type="hidden" name="starred" value={m.starred ? '0' : '1'} /><button aria-label="Star"><Star size={17} className={m.starred ? 'fill-charcoal text-charcoal' : 'text-ink'} /></button></form>
            <Link href={`/app/mail/${m.id}`} className="flex min-w-0 flex-1 items-center gap-3 text-[13px]">
              <span className={cn('w-[160px] shrink-0 truncate', !m.read && 'font-bold')}>{folder === 'sent' || folder === 'drafts' ? m.to : m.from}</span>
              <span className="min-w-0 flex-1 truncate"><span className={cn(!m.read && 'font-bold')}>{m.subject}</span> <span className="text-muted">– {m.preview}</span></span>
              {m.attachments.length > 0 && <Paperclip size={15} className="shrink-0" />}
              {m.label && <span className="hidden shrink-0 rounded-full bg-tint px-2.5 py-0.5 text-[11px] sm:inline">{m.label}</span>}
              <span className={cn('w-[72px] shrink-0 text-right text-xs', !m.read ? 'font-bold' : 'text-muted')}>{mailStamp(m.created_at)}</span>
            </Link>
          </li>))}</ul>
      )}
    </div>
  );
}
