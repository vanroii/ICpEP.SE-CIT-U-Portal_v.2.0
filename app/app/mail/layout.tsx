import Link from 'next/link';
import { Archive, FileText, Inbox, Pencil, Send, Star, Trash2 } from 'lucide-react';
import { requireRole } from '@/lib/session';
import { mailFor } from '@/lib/data';
import { PageHeader } from '@/components/ui';

export default async function MailLayout({ children }: { children: React.ReactNode }) {
  const me = await requireRole(['officer', 'faculty']);
  const unread = (await mailFor(me, 'inbox')).filter((m) => !m.read).length;
  const folders = [['inbox', 'Inbox', Inbox, unread], ['starred', 'Starred', Star, 0], ['sent', 'Sent', Send, 0], ['drafts', 'Drafts', FileText, 0], ['archive', 'Archive', Archive, 0], ['trash', 'Trash', Trash2, 0]] as const;
  const labels = ['Approvals', 'Org Activities', 'Reports', 'Announcements'];
  return (
    <>
      <PageHeader title="Mail" sub="Private mail between ICpEP officers and faculty." />
      <div className="grid gap-5 lg:grid-cols-[220px_1fr]">
        <aside className="space-y-4">
          <Link href="/app/mail/compose" className="btn-primary w-full"><Pencil size={15} /> Compose</Link>
          <nav className="card p-2">{folders.map(([k, l, Icon, n]) => <Link key={k} href={`/app/mail?folder=${k}`} className="flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium text-muted hover:bg-surface2 hover:text-ink"><Icon size={15} />{l}{n > 0 && <span className="ml-auto rounded-full bg-brand px-1.5 text-[10px] font-bold text-white">{n}</span>}</Link>)}</nav>
          <div className="card p-3"><p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wide text-faint">Labels</p>{labels.map((l) => <Link key={l} href={`/app/mail?label=${encodeURIComponent(l)}`} className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-[13px] text-muted hover:bg-surface2"><span className="h-2 w-2 rounded-full bg-brand" />{l}</Link>)}</div>
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </>
  );
}
