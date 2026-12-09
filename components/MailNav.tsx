'use client';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Archive, FileText, Inbox, Pencil, Send, Star, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const FOLDERS = [['inbox', 'Inbox', Inbox], ['starred', 'Starred', Star], ['sent', 'Sent', Send], ['drafts', 'Drafts', FileText], ['archive', 'Archive', Archive], ['trash', 'Trash', Trash2]] as const;
export function MailNav({ unread, drafts, labels }: { unread: number; drafts: number; labels: string[] }) {
  const sp = useSearchParams(); const path = usePathname();
  const folder = sp.get('folder') || (path === '/app/mail' || path.startsWith('/app/mail/') ? 'inbox' : ''); const label = sp.get('label');
  return (
    <aside className="w-full shrink-0 lg:w-[208px]">
      <Link href="/app/mail/compose" className="flex h-12 w-fit items-center gap-3 rounded-full bg-tint px-6 text-[15px] font-semibold text-ink shadow-sm hover:brightness-95"><Pencil size={17} /> Compose</Link>
      <nav className="mt-4 space-y-0.5">{FOLDERS.map(([k, l, Icon]) => {
        const n = k === 'inbox' ? unread : k === 'drafts' ? drafts : 0; const active = !label && folder === k;
        return <Link key={k} href={`/app/mail?folder=${k}`} className={cn('flex items-center gap-3 rounded-full px-4 py-2 text-[13px] text-ink', active ? 'bg-tint font-bold' : 'hover:bg-tint/60')}><Icon size={16} />{l}{n > 0 && <span className="ml-auto text-xs font-bold">{n}</span>}</Link>;
      })}</nav>
      <p className="mb-1 mt-5 px-4 text-xs text-muted">Labels</p>
      <div className="space-y-0.5">{labels.map((l) => <Link key={l} href={`/app/mail?label=${encodeURIComponent(l)}`} className={cn('flex items-center gap-3 rounded-full px-4 py-2 text-[13px] text-ink', label === l ? 'bg-tint font-semibold' : 'hover:bg-tint/60')}><span className="h-2.5 w-2.5 rounded-sm bg-tint ring-1 ring-line" />{l}</Link>)}</div>
      <p className="mt-6 px-4 text-[11px] leading-snug text-muted">Mail is available only between ICpEP officers and faculty.</p>
    </aside>
  );
}
