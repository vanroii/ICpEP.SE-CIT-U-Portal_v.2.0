import Link from 'next/link';
import { Paperclip, Star } from 'lucide-react';
import { requireRole } from '@/lib/session';
import { mailFor } from '@/lib/data';
import { mailFlag } from '@/lib/actions';
import { Empty } from '@/components/ui';
import { cn, timeAgo } from '@/lib/utils';
export const metadata = { title: 'Mail' };
export default async function MailList({ searchParams }: { searchParams: { folder?: string; label?: string } }) {
  const me = await requireRole(['officer', 'faculty']);
  const folder = searchParams.folder || 'inbox', label = searchParams.label || '';
  const rows = await mailFor(me, label ? 'inbox' : folder, label);
  const back = `/app/mail?folder=${folder}`;
  return (
    <div className="card overflow-hidden">
      <div className="border-b border-line bg-surface2 px-4 py-2.5 text-xs font-semibold capitalize text-muted">{label || folder} · {rows.length}</div>
      {!rows.length ? <Empty title="Nothing here" /> : (
        <ul className="divide-y divide-line">
          {rows.map((m) => (
            <li key={m.id} className={cn('flex items-center gap-3 px-4 py-3 hover:bg-surface2', !m.read && 'bg-surface2/50')}>
              <form action={mailFlag}><input type="hidden" name="id" value={m.id} /><input type="hidden" name="back" value={back} /><input type="hidden" name="starred" value={m.starred ? '0' : '1'} /><button aria-label="Star"><Star size={16} className={m.starred ? 'fill-amber-400 text-amber-400' : 'text-faint'} /></button></form>
              <Link href={`/app/mail/${m.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                <span className={cn('w-40 shrink-0 truncate text-[13px]', !m.read ? 'font-bold' : 'text-muted')}>{folder === 'sent' ? `To: ${m.to}` : m.from}</span>
                <span className="min-w-0 flex-1 truncate text-[13px]"><span className={cn(!m.read && 'font-semibold')}>{m.subject}</span> <span className="text-muted">– {m.preview}</span></span>
                {m.label && <span className="badge hidden sm:inline-flex">{m.label}</span>}
                {m.attachments.length > 0 && <Paperclip size={14} className="text-faint" />}
                <span className="w-16 shrink-0 text-right text-[11px] text-faint">{timeAgo(m.created_at)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
