import Link from 'next/link';
import { requireRole } from '@/lib/session';
import { listUsers } from '@/lib/data';
import { Avatar, PageHeader, SearchForm } from '@/components/ui';
import { roleName } from '@/lib/utils';
export const metadata = { title: 'Profile Management' };
export default async function Profiles({ searchParams }: { searchParams: { q?: string } }) {
  await requireRole(['admin']);
  const rows = await listUsers({ q: searchParams.q });
  return (
    <>
      <PageHeader title="Profile management" sub="View and edit any user profile." actions={<SearchForm action="/app/admin/profiles" q={searchParams.q} placeholder="Search users…" />} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{rows.map((u) => (
        <div key={u.id} className="card p-5"><div className="flex items-center gap-3"><Avatar name={u.full_name} size={46} dot={u.active} /><div className="min-w-0 leading-tight"><p className="truncate text-[13px] font-semibold">{u.full_name}</p><p className="truncate text-xs text-muted">{u.email}</p></div></div>
          <div className="mt-3 flex flex-wrap gap-1.5"><span className="badge-brand">{roleName[u.role]}</span>{u.year_level && <span className="badge-outline">{u.year_level}</span>}</div>
          <div className="mt-4 flex gap-2"><Link href={`/app/users/${u.id}`} className="btn-secondary btn-sm">View</Link><Link href={`/app/admin/users/${u.id}`} className="btn-secondary btn-sm">Edit</Link></div></div>
      ))}</div>
    </>
  );
}
