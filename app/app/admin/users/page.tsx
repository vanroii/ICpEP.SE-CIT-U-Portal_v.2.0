import Link from 'next/link';
import { requireRole } from '@/lib/session';
import { listUsers } from '@/lib/data';
import { setUserActive } from '@/lib/actions';
import { PageHeader } from '@/components/ui';
import { Pagination } from '@/components/PublicBits';
import { AutoSelect } from '@/components/AutoSelect';
import { fmtDate } from '@/lib/utils';
import { Search } from 'lucide-react';
export const metadata = { title: 'User Management' };
const label = (u: { role: string }) => ({ non_member: 'Student · Non-Member', member: 'Student · Member', officer: 'Officer', faculty: 'Faculty', admin: 'Administrator' } as Record<string, string>)[u.role];
export default async function Users({ searchParams }: { searchParams: { q?: string; role?: string; status?: string; page?: string } }) {
  await requireRole(['admin']);
  const rows = await listUsers(searchParams);
  const per = 5, pages = Math.max(1, Math.ceil(rows.length / per)), cur = Math.min(+(searchParams.page || 1), pages);
  const slice = rows.slice((cur - 1) * per, cur * per);
  const th = 'px-4 py-3 text-left text-xs font-semibold text-ink';
  return (
    <>
      <PageHeader title="User Management" sub="Create, edit, deactivate accounts and assign or change roles." />
      <form className="mb-5 flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-[340px]"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" /><input name="q" defaultValue={searchParams.q} placeholder="Search name, email or student number..." className="input w-full pl-9" /></div>
        <AutoSelect name="role" value={searchParams.role || 'all'} className="input w-[170px]" options={[['all', 'Role: All'], ['non_member', 'Non-Member'], ['member', 'Member'], ['officer', 'Officer'], ['faculty', 'Faculty'], ['admin', 'Administrator']]} />
        <AutoSelect name="status" value={searchParams.status || 'all'} className="input w-[170px]" options={[['all', 'Status: All'], ['active', 'Active'], ['deactivated', 'Deactivated']]} />
        <Link href="/app/admin/users/new" className="btn-primary ml-auto">+ Create User</Link>
      </form>
      <div className="card overflow-x-auto"><table className="w-full min-w-[760px] text-[13px]"><thead className="bg-tint"><tr><th className={th}>User</th><th className={th}>Email</th><th className={th}>Role</th><th className={th}>Status</th><th className={th}>Created</th><th className={th}>Actions</th></tr></thead>
        <tbody className="divide-y divide-line">{slice.map((u) => (
          <tr key={u.id}><td className="px-4 py-3.5">{u.full_name}</td><td className="px-4 py-3.5">{u.email}</td><td className="px-4 py-3.5"><span className="badge">{label(u)}</span></td>
            <td className="px-4 py-3.5">{u.active ? <span className="badge-brand">Active</span> : <span className="badge-outline">Deactivated</span>}</td><td className="px-4 py-3.5">{fmtDate(u.created_at, { month: 'short', year: 'numeric' })}</td>
            <td className="px-4 py-3"><div className="flex gap-2"><Link href={`/app/admin/users/${u.id}`} className="btn-secondary btn-sm">Edit</Link>
              <form action={setUserActive}><input type="hidden" name="id" value={u.id} /><button name="active" value={u.active ? '0' : '1'} className="btn-secondary btn-sm">{u.active ? 'Deactivate' : 'Activate'}</button></form></div></td></tr>))}
          {!slice.length && <tr><td colSpan={6} className="px-4 py-10 text-center text-xs text-muted">No users found.</td></tr>}</tbody></table></div>
      <div className="flex justify-center"><Pagination page={cur} pages={pages} base="/app/admin/users" params={{ q: searchParams.q, role: searchParams.role, status: searchParams.status }} /></div>
    </>
  );
}
