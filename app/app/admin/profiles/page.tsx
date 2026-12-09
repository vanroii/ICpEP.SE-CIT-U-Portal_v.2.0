import Link from 'next/link';
import { Search } from 'lucide-react';
import { requireRole } from '@/lib/session';
import { listUsers } from '@/lib/data';
import { adminUpdateProfile } from '@/lib/actions';
import { Avatar, PageHeader } from '@/components/ui';
import { Pagination } from '@/components/PublicBits';
import { AutoSelect } from '@/components/AutoSelect';
export const metadata = { title: 'Profile Management' };
const L = ({ children }: { children: React.ReactNode }) => <label className="mb-1 mt-3 block text-xs font-medium text-ink">{children}</label>;
export default async function Profiles({ searchParams }: { searchParams: { q?: string; role?: string; id?: string; page?: string } }) {
  await requireRole(['admin']);
  const rows = await listUsers({ q: searchParams.q, role: searchParams.role });
  const per = 3, pages = Math.max(1, Math.ceil(rows.length / per)), cur = Math.min(+(searchParams.page || 1), pages);
  const slice = rows.slice((cur - 1) * per, cur * per);
  const sel = rows.find((r) => r.id === searchParams.id) || slice[0];
  const th = 'px-4 py-3 text-left text-xs font-semibold text-ink';
  const pill = (r: string) => r === 'member' ? <span className="badge-brand">Member</span> : r === 'officer' ? <span className="badge-brand">Officer</span> : r === 'faculty' ? <span className="badge-brand">Faculty</span> : r === 'admin' ? <span className="badge-brand">Admin</span> : <span className="badge">Non-Member</span>;
  const q = new URLSearchParams(Object.entries({ q: searchParams.q, role: searchParams.role, page: String(cur) }).filter(([, v]) => v) as [string, string][]);
  return (
    <>
      <PageHeader title="Profile Management" sub="View and edit user profiles." />
      <form className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-[320px]"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" /><input name="q" defaultValue={searchParams.q} placeholder="Search profiles..." className="input w-full pl-9" /></div>
        <AutoSelect name="role" value={searchParams.role || 'all'} className="input w-[170px]" options={[['all', 'Role: All'], ['non_member', 'Non-Member'], ['member', 'Member'], ['officer', 'Officer'], ['faculty', 'Faculty'], ['admin', 'Administrator']]} />
      </form>
      <div className="grid items-start gap-5 lg:grid-cols-[1fr_1fr]">
        <div className="card overflow-x-auto"><table className="w-full min-w-[420px] text-[13px]"><thead className="bg-tint"><tr><th className={th}>Profile</th><th className={th}>Program · Year</th><th className={th}>Status</th><th className={th}>Actions</th></tr></thead>
          <tbody className="divide-y divide-line">{slice.map((u) => (
            <tr key={u.id} className={sel?.id === u.id ? 'bg-tint/50' : ''}><td className="px-4 py-3.5">{u.full_name}</td><td className="px-4 py-3.5">BSCpE · {(u.year_level || '').slice(0, 3)}</td><td className="px-4 py-3.5">{pill(u.role)}</td>
              <td className="px-4 py-3"><Link href={`/app/admin/profiles?${q}&id=${u.id}`} className="btn-secondary btn-sm">Edit</Link></td></tr>))}
            {!slice.length && <tr><td colSpan={4} className="px-4 py-10 text-center text-xs text-muted">No profiles found.</td></tr>}</tbody></table></div>
        {sel && (
          <form key={sel.id} action={adminUpdateProfile} encType="multipart/form-data" className="card p-5">
            <input type="hidden" name="id" value={sel.id} />
            <h2 className="text-[17px] font-bold text-ink">Edit profile</h2>
            <div className="mt-3 flex items-center gap-3"><Avatar name={sel.full_name} src={sel.avatar_url} size={56} />
              <label className="btn-secondary h-10 flex-1 cursor-pointer justify-center">Change Photo<input type="file" name="avatar" accept="image/*" className="sr-only" /></label></div>
            <L>Full name</L><input name="full_name" defaultValue={sel.full_name} className="input" />
            <L>Program</L><select name="program" defaultValue={sel.program || 'BS Computer Engineering'} className="input"><option>BS Computer Engineering</option></select>
            <L>Year level</L><select name="year_level" defaultValue={sel.year_level || '1st year'} className="input">{['1st year', '2nd year', '3rd year', '4th year'].map((y) => <option key={y}>{y}</option>)}</select>
            <L>Contact number</L><input name="contact" defaultValue={sel.contact || ''} placeholder="+63 9XX XXX XXXX" className="input" />
            <button className="mt-4 h-10 w-full rounded-lg bg-charcoal text-sm font-semibold text-white">Save Profile</button>
          </form>)}
      </div>
      <div className="flex justify-center"><Pagination page={cur} pages={pages} base="/app/admin/profiles" params={{ q: searchParams.q, role: searchParams.role }} /></div>
    </>
  );
}
