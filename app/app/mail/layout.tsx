import { Suspense } from 'react';
import { requireRole } from '@/lib/session';
import { mailFor } from '@/lib/data';
import { MailNav } from '@/components/MailNav';

export default async function MailLayout({ children }: { children: React.ReactNode }) {
  const me = await requireRole(['officer', 'faculty']);
  const [inbox, drafts] = await Promise.all([mailFor(me, 'inbox'), mailFor(me, 'drafts')]);
  return (
    <div className="-mx-3 -mt-2 flex flex-col gap-4 lg:flex-row">
      <Suspense><MailNav unread={inbox.filter((m) => !m.read).length} drafts={drafts.length} labels={['Approvals', 'Reports', 'Org Activities', 'Announcements']} /></Suspense>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
