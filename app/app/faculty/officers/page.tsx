import { requireRole } from '@/lib/session';
import { listMembers, officerAssignments } from '@/lib/data';
import { assignOfficer, removeOfficer } from '@/lib/actions';
import { PageHeader } from '@/components/ui';
import { Pagination } from '@/components/PublicBits';
import { Search } from 'lucide-react';
export const metadata = { title: 'Officer Assignment' };
const POSITIONS = ['President', 'Vice President', 'Secretary', 'Treasurer', 'Auditor', 'Public Relations Officer', 'Events Head', 'Committee Head'];
const L = ({ children }: { children: React.ReactNode }) => <label className="mb-1 mt-3 block text-xs font-medium text-ink">{children}</label>;
export default async function Page({ searchParams }: { searchParams: { page?: string; find?: string } }) {
  await requireRole(['faculty', 'admin']);
  const [officers, members] = await Promise.all([officerAssignments(), listMembers(searchParams.find)]);
  const per = 4, pages = Math.max(1, Math.ceil(officers.length / per)), cur = Math.min(+(searchParams.page || 1), pages);
  const slice = officers.slice((cur - 1) * per, cur * per);
  const th = 'px-4 py-3 text-left text-xs font-semibold text-ink';
  return (
    <>
      <PageHeader title="Officer Assignment" sub="Assign and manage ICpEP officers." />
      <div className="grid items-start gap-5 lg:grid-cols-[1.4fr_1fr]">
        <section className="card p-5"><h2 className="text-[17px] font-bold text-ink">Current officers</h2>
          <div className="mt-3 overflow-x-auto rounded-xl border border-line"><table className="w-full min-w-[480px] text-[13px]"><thead className="bg-tint"><tr><th className={th}>Officer</th><th className={th}>Position</th><th className={th}>School year</th><th className={th}>Actions</th></tr></thead>
            <tbody className="divide-y divide-line">{slice.map((o: any) => (
              <tr key={o.id}><td className="px-4 py-3.5">{o.name}</td><td className="px-4 py-3.5">{o.position}</td><td className="px-4 py-3.5">{o.school_year}</td>
                <td className="px-4 py-3"><div className="flex gap-2"><a href={`?find=${encodeURIComponent(o.name)}`} className="btn-secondary btn-sm">Change</a>
                  <form action={removeOfficer}><input type="hidden" name="id" value={o.id} /><button className="btn-secondary btn-sm">Remove</button></form></div></td></tr>))}
              {!slice.length && <tr><td colSpan={4} className="px-4 py-8 text-center text-xs text-muted">No officers assigned.</td></tr>}</tbody></table></div>
          <div className="flex justify-center"><Pagination page={cur} pages={pages} base="/app/faculty/officers" /></div></section>
        <section className="card p-5"><h2 className="text-[17px] font-bold text-ink">Assign an officer</h2>
          <form className="mt-3"><label className="mb-1 block text-xs font-medium text-ink">Find user</label><div className="relative"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" /><input name="find" defaultValue={searchParams.find} placeholder="Search name or student number..." className="input w-full pl-9" /></div></form>
          <form action={assignOfficer}>
            <L>Member</L><select name="profile_id" required className="input">{members.map((m) => <option key={m.id} value={m.id}>{m.full_name} · {m.student_number}</option>)}</select>
            <L>Position</L><select name="position" className="input">{POSITIONS.map((p) => <option key={p}>{p}</option>)}</select>
            <L>School year</L><select name="school_year" className="input"><option>2025–2026</option><option>2026–2027</option></select>
            <p className="mt-3 rounded-lg bg-tint px-3 py-2.5 text-xs text-muted">The user receives the ICpEP Officer role and is notified.</p>
            <button className="mt-3 h-10 w-full rounded-lg bg-charcoal text-sm font-semibold text-white">Assign Officer</button></form></section>
      </div>
    </>
  );
}
