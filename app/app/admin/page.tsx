import Link from 'next/link';
import { requireRole } from '@/lib/session';
import { adminStats, auditLog } from '@/lib/data';
import { PageHeader } from '@/components/ui';
import { Bars, StatCard } from '@/components/Bars';
export const metadata = { title: 'Administrator Dashboard' };
export default async function Admin() {
  await requireRole(['admin']);
  const [a, log] = await Promise.all([adminStats(), auditLog()]);
  const roles: [string, number][] = [['Student (Non-Member)', a.roles.non_member], ['Student (Member)', a.roles.member], ['ICpEP Officer', a.roles.officer], ['Faculty / Adviser', a.roles.faculty], ['Administrator', a.roles.admin]];
  const quick: [string, string][] = [['Assign / Change Role', '/app/admin/users'], ['Moderate Content', '/app/admin/moderation'], ['Open System Settings', '/app/admin/settings']];
  const th = 'px-4 py-2.5 text-left text-xs font-semibold text-ink';
  return (
    <>
      <PageHeader title="Administrator Dashboard" sub="System access, users and content at a glance." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total users" value={a.total} sub="All roles" /><StatCard title="Active accounts" value={a.active} sub="Can log in" /><StatCard title="Deactivated" value={a.deactivated} sub="Access blocked" /><StatCard title="Content items" value={a.content} sub="Published + drafts" />
      </div>
      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[1fr_1fr]">
        <section className="card p-5"><h2 className="text-[17px] font-bold text-ink">Users by role</h2>
          <div className="mt-3 overflow-hidden rounded-xl border border-line"><table className="w-full text-[13px]"><thead className="bg-tint"><tr><th className={th}>Role</th><th className={th}>Users</th></tr></thead><tbody className="divide-y divide-line">{roles.map(([l, n]) => <tr key={l}><td className="px-4 py-3">{l}</td><td className="px-4 py-3">{n}</td></tr>)}</tbody></table></div></section>
        <section className="card p-5"><h2 className="text-[17px] font-bold text-ink">Quick actions</h2>
          <div className="mt-3 space-y-2.5"><Link href="/app/admin/users/new" className="flex h-10 w-full items-center justify-center rounded-lg bg-charcoal text-sm font-semibold text-white">+ Create User Account</Link>
            {quick.map(([l, h]) => <Link key={h} href={h} className="btn-secondary flex h-10 w-full items-center justify-center">{l}</Link>)}</div></section>
      </div>
      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[1fr_1fr]">
        <section className="card p-5"><h2 className="text-[17px] font-bold text-ink">Recent system activity</h2>
          <ul className="mt-3 divide-y divide-line overflow-hidden rounded-xl border border-line">{log.slice(0, 4).map((l, i) => (
            <li key={l.id} className="flex items-center gap-3 px-4 py-3 text-[13px]"><span className="h-4 w-4 shrink-0 rounded border border-line" /><span className="min-w-0 flex-1"><span className="block truncate font-medium text-ink">{l.action}: {l.target}</span><span className="text-xs text-muted">{l.actor} · {l.when}</span></span>{i < 2 && <span className="h-2 w-2 rounded-full bg-brand" />}</li>))}</ul>
          <Link href="/app/admin/audit" className="mt-3 inline-block text-[13px] font-medium text-brand-dark">Open audit log →</Link></section>
        <Bars title="New accounts per month" values={a.perMonth} labels={a.labels} />
      </div>
    </>
  );
}
