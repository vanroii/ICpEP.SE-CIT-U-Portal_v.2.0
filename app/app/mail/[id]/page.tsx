import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Archive, ArrowLeft, ChevronLeft, ChevronRight, File, Forward, Mail as MailIcon, MoreVertical, Reply, Star, Trash2 } from 'lucide-react';
import { requireRole } from '@/lib/session';
import { getMail, mailFor } from '@/lib/data';
import { mailFlag } from '@/lib/actions';
import { fmtDate } from '@/lib/utils';

export default async function MailDetail({ params }: { params: { id: string } }) {
  const me = await requireRole(['officer', 'faculty']);
  const m = await getMail(params.id, me);
  if (!m) notFound();
  const all = await mailFor(me, m.folder);
  const idx = Math.max(0, all.findIndex((x) => x.id === m.id)), prev = all[idx - 1], next = all[idx + 1];
  const initials = m.from.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  const act = (folder: string, icon: React.ReactNode, label: string) => <form action={mailFlag}><input type="hidden" name="id" value={m.id} /><input type="hidden" name="folder" value={folder} /><input type="hidden" name="back" value="/app/mail" /><button aria-label={label} className="text-ink">{icon}</button></form>;
  const today = new Date(m.created_at).toDateString() === new Date().toDateString();
  return (
    <div className="min-h-[760px] overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="flex items-center gap-5 border-b border-line px-5 py-3">
        <Link href="/app/mail" aria-label="Back" className="text-ink"><ArrowLeft size={18} /></Link>
        {act('archive', <Archive size={17} />, 'Archive')}{act('trash', <Trash2 size={17} />, 'Delete')}
        <form action={mailFlag}><input type="hidden" name="id" value={m.id} /><input type="hidden" name="read" value="0" /><input type="hidden" name="back" value="/app/mail" /><button aria-label="Mark unread" className="text-ink"><MailIcon size={17} /></button></form>
        <MoreVertical size={17} />
        <span className="ml-auto text-xs text-muted">{idx + 1} of {all.length}</span>
        {prev ? <Link href={`/app/mail/${prev.id}`} aria-label="Newer"><ChevronLeft size={18} /></Link> : <ChevronLeft size={18} className="opacity-40" />}
        {next ? <Link href={`/app/mail/${next.id}`} aria-label="Older"><ChevronRight size={18} /></Link> : <ChevronRight size={18} className="opacity-40" />}
      </div>
      <div className="px-7 py-6">
        <div className="flex flex-wrap items-center gap-2"><h1 className="text-[24px] font-bold leading-tight text-ink">{m.subject}</h1>{m.label && <span className="rounded-full bg-tint px-2.5 py-0.5 text-[11px]">{m.label}</span>}<span className="rounded-full bg-tint px-2.5 py-0.5 text-[11px] capitalize">{m.folder}</span></div>
        <div className="mt-6 flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-navy to-brand text-xs font-bold text-white">{initials}</span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3"><div className="leading-tight"><p className="text-[15px] font-bold text-ink">{m.from}</p><p className="text-xs text-muted">to {m.to === me.full_name ? 'me' : m.to}</p></div>
              <span className="text-xs text-muted">{today ? 'Today, ' : ''}{new Date(m.created_at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</span>
              <Star size={16} className={m.starred ? 'fill-charcoal text-charcoal' : 'text-ink'} /><Link href={`/app/mail/compose?reply=${m.id}`} aria-label="Reply"><Reply size={16} /></Link><MoreVertical size={16} /></div>
            <div className="mt-4 space-y-3 whitespace-pre-line text-[14px] leading-relaxed text-ink">{m.body}</div>
            {m.attachments.length > 0 && <div className="mt-4 flex flex-wrap gap-3">{m.attachments.map((a) => <div key={a.name} className="flex items-center gap-3 rounded-xl border border-line bg-tint/50 px-3 py-2.5"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-tint"><File size={16} /></span><span className="text-xs leading-tight"><span className="block font-semibold text-ink">{a.name}</span><span className="text-muted">{a.size}</span></span></div>)}</div>}
            <div className="mt-8 flex items-center gap-3 border-b border-line pb-4 text-[13px]"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-tint text-[11px] font-bold">Me</span><span className="text-ink">Me · Received. We will send the revised figures on Thursday.</span><span className="text-xs text-muted">{fmtDate(m.created_at, { month: 'short', day: '2-digit' })}</span></div>
            <div className="mt-5 flex gap-3"><Link href={`/app/mail/compose?reply=${m.id}`} className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 text-[13px] font-medium text-ink hover:bg-surface2"><Reply size={15} /> Reply</Link><Link href={`/app/mail/compose?forward=${m.id}`} className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 text-[13px] font-medium text-ink hover:bg-surface2"><Forward size={15} /> Forward</Link></div>
          </div>
        </div>
      </div>
    </div>
  );
}
