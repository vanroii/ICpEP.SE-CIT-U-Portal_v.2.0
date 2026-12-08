import Link from 'next/link';
import { requireRole } from '@/lib/session';
import { listUsers } from '@/lib/data';
import { Avatar, PageHeader, Pill, Table } from '@/components/ui';
import { roleName } from '@/lib/utils';
export const metadata = { title: 'User Management' };
export default async function Users({ searchParams }: { searchParams: { q?: string; role?: string; status?: string } }) {
  await requireRole(['admin']);
  const rows = await listUsers(searchParams);
  return (
    <>
      <PageHeader title="User management" sub={`${rows.length} accounts`} actions={<Link href="/app/admin/users/new" className="btn-primary">+ Create user</Link>} />
      <form className="mb-4 flex flex-wrap gap-2"><input name="q" defaultValue={searchParams.q} placeholder="Search name, email, student no…" className="input max-w-xs" />
        <select name="role" defaultValue={searchParams.role || 'all'} className="input w-auto"><option value="all">All roles</option>{Object.entries(roleName).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <select name="status" defaultValue={searchParams.status || 'all'} className="input w-auto"><option value="all">All statuses</option><option value="active">Active</option><option value="deactivated">Deactivated</option></select><button className="btn-secondary">Filter</button></form>
      <Table head={['User', 'Student no.', 'Role', 'Status', '']} empty={!rows.length}>{rows.map((u) => (
        <tr key={u.id}><td className="td"><div className="flex items-center gap-3"><Avatar name={u.full_name} size={32} /><span className="leading-tight"><span className="block font-medium">{u.full_name}</span><span className="text-xs text-muted">{u.email}</span></span></div></td><td className="td text-muted">{u.student_number || '—'}</td><td className="td"><Pill tone="brand">{roleName[u.role]}</Pill></td><td className="td"><Pill tone={u.status === 'Active' ? 'ok' : 'bad'}>{u.status}</Pill></td><td className="td text-right"><Link href={`/app/admin/users/${u.id}`} className="btn-secondary btn-sm">Edit</Link></td></tr>
      ))}</Table>
    </>
  );
}
