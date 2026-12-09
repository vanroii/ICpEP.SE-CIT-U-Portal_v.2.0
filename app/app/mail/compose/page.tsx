import Link from 'next/link';
import { Image as ImageIcon, Paperclip, Send, Trash2, X, Minus } from 'lucide-react';
import { requireRole } from '@/lib/session';
import { getMail, mailFor, recipientsForMail } from '@/lib/data';
import { sendMail } from '@/lib/actions';
import { MailList } from '@/components/MailList';
export const metadata = { title: 'Compose Mail' };
export default async function Compose({ searchParams }: { searchParams: { reply?: string; forward?: string } }) {
  const me = await requireRole(['officer', 'faculty']);
  const [to, rows] = await Promise.all([recipientsForMail(me), mailFor(me, 'inbox')]);
  const src = searchParams.reply || searchParams.forward ? await getMail((searchParams.reply || searchParams.forward)!, me) : null;
  const isReply = !!searchParams.reply && !!src;
  const subject = src ? `${isReply ? 'Re' : 'Fwd'}: ${src.subject.replace(/^(Re|Fwd): /, '')}` : '';
  const toId = isReply ? to.find((r: { id: string; name: string }) => r.name === src!.from)?.id : undefined;
  return (
    <>
      <MailList rows={rows} folder="inbox" label="" tab="Primary" page={1} />
      <form action={sendMail} className="fixed bottom-2 right-6 z-40 flex h-[480px] w-[540px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-t-xl border border-line bg-surface shadow-pop">
        <div className="flex items-center justify-between bg-charcoal px-4 py-3 text-sm font-semibold text-white"><span>New Message</span><span className="flex gap-3"><Link href="/app/mail" aria-label="Minimize"><Minus size={16} /></Link><Link href="/app/mail" aria-label="Close"><X size={16} /></Link></span></div>
        <div className="flex items-center gap-3 border-b border-line px-4 py-2.5 text-[13px]"><span className="text-muted">To</span>
          <select name="to" required defaultValue={toId} className="rounded-full border border-line bg-surface px-3 py-1 text-xs">{to.map((r: { id: string; name: string }) => <option key={r.id} value={r.id}>{r.name}</option>)}</select>
          <span className="ml-auto text-xs text-muted">Cc&nbsp;&nbsp;&nbsp;Bcc</span></div>
        <div className="flex items-center gap-3 border-b border-line px-4 py-2.5 text-[13px]"><span className="text-muted">Subject</span><input name="subject" defaultValue={subject} className="min-w-0 flex-1 bg-transparent outline-none" /></div>
        <textarea name="body" required defaultValue={src ? `\n\n— ${src.from} wrote:\n${src.body}` : ''} placeholder="Write your message…" className="min-h-0 flex-1 resize-none bg-transparent px-4 py-3 text-[13px] leading-relaxed outline-none" />
        <div className="flex items-center gap-4 px-4 py-3">
          <button name="intent" value="send" className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-brand to-brand-dark px-5 py-2.5 text-sm font-semibold text-white">Send <Send size={14} /></button>
          <span className="text-sm text-ink">Aa</span><Paperclip size={17} /><ImageIcon size={17} />
          <select name="label" aria-label="Label" className="rounded-full border border-line bg-surface px-2 py-1 text-xs"><option value="">No label</option><option>Approvals</option><option>Org Activities</option><option>Reports</option><option>Announcements</option></select>
          <Link href="/app/mail" className="ml-auto text-ink" aria-label="Discard"><Trash2 size={17} /></Link>
        </div>
      </form>
    </>
  );
}
