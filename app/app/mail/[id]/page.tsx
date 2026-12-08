import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Archive, Paperclip, Trash2 } from 'lucide-react';
import { requireRole } from '@/lib/session';
import { getMail } from '@/lib/data';
import { mailFlag } from '@/lib/actions';
import { Avatar } from '@/components/ui';
import { fmtDate } from '@/lib/utils';
export default async function MailDetail({ params }: { params: { id: string } }) {
  const me = await requireRole(['officer', 'faculty']);
  const m = await getMail(params.id, me);
  if (!m) notFound();
  const act = (folder: string, icon: React.ReactNode, label: string) => <form action={mailFlag}><input type="hidden" name="id" value={m.id} /><input type="hidden" name="folder" value={folder} /><input type="hidden" name="back" value="/app/mail" /><button className="btn-secondary btn-sm">{icon}{label}</button></form>;
  return (
    <div className="card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3"><Link href="/app/mail" className="text-xs font-medium text-brand-dark dark:text-brand-light">← Back to inbox</Link><div className="flex gap-2">{act('archive', <Archive size={13} />, 'Archive')}{act('trash', <Trash2 size={13} />, 'Delete')}</div></div>
      <div className="p-6">
        <div className="flex flex-wrap items-center gap-2"><h1 className="text-xl font-bold">{m.subject}</h1>{m.label && <span className="badge">{m.label}</span>}</div>
        <div className="mt-4 flex items-center gap-3"><Avatar name={m.from} size={40} /><p className="text-[13px] leading-tight"><span className="block font-semibold">{m.from}</span><span className="text-xs text-muted">to {m.to} · {fmtDate(m.created_at, { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })}</span></p></div>
        <div className="mt-6 space-y-3 whitespace-pre-line text-[14px] leading-relaxed">{m.body}</div>
        {m.attachments.length > 0 && <div className="mt-6 flex flex-wrap gap-3">{m.attachments.map((a) => <div key={a.name} className="card-flat flex items-center gap-3 bg-surface2 px-4 py-2.5"><Paperclip size={15} className="text-brand" /><span className="text-xs leading-tight"><span className="block font-medium">{a.name}</span><span className="text-faint">{a.size}</span></span></div>)}</div>}
        <Link href="/app/mail/compose" className="btn-primary mt-6">Reply</Link>
      </div>
    </div>
  );
}
