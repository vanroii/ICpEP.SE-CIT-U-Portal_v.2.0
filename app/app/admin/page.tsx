import Link from 'next/link';
import { requireRole } from '@/lib/session';
import { analytics, auditLog } from '@/lib/data';
import { PageHeader, Stat, Table } from '@/components/ui';
export const metadata = { title: 'Admin Dashboard' };
export default async function Admin() {
  await requireRole(['admin']);
  const [a, log] = await Promise.all([analytics(), auditLog()]);
  const quick = [['Add user', '/app/admin/users/new'], ['Roles & permissions', '/app/admin/roles'], ['Content moderation', '/app/admin/moderation'], ['System settings', '/app/admin/settings']];
  return (
    <>
      <PageHeader title="Admin dashboard" sub="System overview and quick actions." />
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Stat label="Total users" value={a.students} /><Stat label="ICpEP members" value={a.members} /><Stat label="Content items" value={a.posts + a.events} /><Stat label="Pending applications" value={a.pending} /></div>
      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{quick.map(([l, h]) => <Link key={h} href={h} className="card px-5 py-4 text-[13px] font-semibold hover:bg-surface2">{l} →</Link>)}</div>
      <div className="mb-3 flex items-center justify-between"><h2 className="text-sm font-semibold">Recent activity</h2><Link href="/app/admin/audit" className="text-xs font-medium text-brand-dark dark:text-brand-light">View audit log</Link></div>
      <Table head={['When', 'Actor', 'Action', 'Target']}>{log.slice(0, 6).map((l) => <tr key={l.id}><td className="td text-muted">{l.when}</td><td className="td font-medium">{l.actor}</td><td className="td">{l.action}</td><td className="td text-muted">{l.target}</td></tr>)}</Table>
    </>
  );
}
