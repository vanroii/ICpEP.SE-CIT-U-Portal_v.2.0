import Link from 'next/link';
import { Search } from 'lucide-react';
import { requireRole } from '@/lib/session';
import { listApplications, listMembers, listRecords, listUploads } from '@/lib/data';
import { reviewApplication } from '@/lib/actions';
import { PageHeader, UnderlineTabs } from '@/components/ui';
import { UploadCard } from '@/components/MasterlistView';
import { StoredRecords, UploadHistory } from '@/components/MasterTables';
import { AutoSelect } from '@/components/AutoSelect';
import { Pagination } from '@/components/PublicBits';
import { cn, fmtDate } from '@/lib/utils';
export const metadata = { title: 'Masterlist & Membership' };
const th = 'px-4 py-2.5 text-left text-xs font-semibold text-ink';
type SP = { tab?: string; q?: string; page?: string; status?: string; sel?: string };
export default async function Page({ searchParams }: { searchParams: SP }) {
  await requireRole(['officer', 'admin']);
  const tab = searchParams.tab || 'masterlist', q = searchParams.q || '', status = searchParams.status || 'pending', page = Math.max(1, +(searchParams.page || 1));
  const head = tab === 'applications'
    ? { title: 'Membership Applications', sub: 'Review applications and approve students found in the member masterlist.' }
    : tab === 'members' ? { title: 'Members', sub: 'Approved ICpEP members.' }
    : { title: 'Masterlist & Membership Management', sub: 'Upload the member masterlist used to approve students and assign the Member role.' };
  const tabs = <UnderlineTabs current={tab} items={[{ key: 'masterlist', label: 'Member Masterlist', href: '/app/officer/masterlist' }, { key: 'applications', label: 'Applications', href: '/app/officer/masterlist?tab=applications' }, { key: 'members', label: 'Members', href: '/app/officer/masterlist?tab=members' }]} />;

  if (tab === 'applications') {
    const [apps, records] = await Promise.all([listApplications(status, q), listRecords('member')]);
    const per = 4, pages = Math.max(1, Math.ceil(apps.length / per)), cur = Math.min(page, pages);
    const slice = apps.slice((cur - 1) * per, cur * per);
    const sel = apps.find((a) => a.id === searchParams.sel) || slice[0];
    const rec = sel && records.find((r) => r.student_number === sel.student_number);
    const base = `/app/officer/masterlist?tab=applications&status=${status}${q ? `&q=${encodeURIComponent(q)}` : ''}`;
    return (
      <>
        <PageHeader title={head.title} sub={head.sub} />
        <div className="mb-5">{tabs}</div>
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_420px]">
          <div>
            <form className="mb-4 flex gap-3"><input type="hidden" name="tab" value="applications" />
              <div className="relative flex-1"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" /><input name="q" defaultValue={q} placeholder="Search applicant..." className="input w-full pl-9" /></div>
              <AutoSelect name="status" value={status} className="input w-[200px]" options={[['pending', 'Status: Pending'], ['approved', 'Status: Approved'], ['rejected', 'Status: Rejected'], ['all', 'Status: All']]} />
            </form>
            <div className="overflow-hidden rounded-xl border border-line bg-surface">
              <table className="w-full text-[13px]"><thead className="bg-tint"><tr><th className={th}>Applicant</th><th className={th}>Student no.</th><th className={th}>Submitted</th><th className={th}>Masterlist</th><th className={th}>Status</th></tr></thead>
                <tbody className="divide-y divide-line">{slice.map((a) => (
                  <tr key={a.id} className={cn(sel?.id === a.id && 'bg-tint/50')}>
                    <td className="px-4 py-3"><Link href={`${base}&sel=${a.id}`} className="hover:underline">{a.name}</Link></td><td className="px-4 py-3">{a.student_number}</td><td className="px-4 py-3">{fmtDate(a.created_at, { month: 'short', day: '2-digit' })}</td>
                    <td className="px-4 py-3"><span className={cn('rounded-full px-2.5 py-0.5 text-[11px]', a.in_masterlist ? 'bg-tint text-ink' : 'border border-line text-ink')}>{a.in_masterlist ? 'Match' : 'No match'}</span></td>
                    <td className="px-4 py-3"><span className={cn('rounded-full px-2.5 py-0.5 text-[11px] capitalize', a.status === 'approved' ? 'bg-brand text-white' : 'border border-line text-ink')}>{a.status}</span></td>
                  </tr>))}
                  {!slice.length && <tr><td colSpan={5} className="px-4 py-10 text-center text-xs text-muted">No applications.</td></tr>}</tbody></table>
            </div>
            <Pagination page={cur} pages={pages} base="/app/officer/masterlist" params={{ tab: 'applications', status, q }} />
          </div>
          <aside className="card p-6">
            {sel ? (
              <form action={reviewApplication}>
                <input type="hidden" name="id" value={sel.id} /><input type="hidden" name="user_id" value={sel.user_id} /><input type="hidden" name="back" value={base} />
                <h2 className="text-[20px] font-bold text-ink">Review application</h2>
                <p className="mt-3 text-[17px] font-bold text-ink">{sel.name}</p>
                <div className="mt-3 grid grid-cols-2 gap-3 text-xs leading-relaxed text-ink">
                  <div className="rounded-xl bg-tint p-3"><p className="mb-1 text-[11px] text-muted">Submitted details</p>{sel.student_number}<br />{sel.name}<br />{sel.program} · {sel.year_level}</div>
                  <div className="rounded-xl bg-tint p-3"><p className="mb-1 text-[11px] text-muted">Masterlist record</p>{rec ? <>{rec.student_number}<br />{rec.full_name}<br />{rec.program} · {rec.year_level}</> : sel.in_masterlist ? <>{sel.student_number}<br />{sel.name}<br />{sel.program} · {sel.year_level}</> : <span className="text-muted">No matching record</span>}</div>
                </div>
                <p className={cn('mt-3 rounded-full px-3 py-1 text-center text-[11px]', sel.in_masterlist ? 'bg-tint text-ink' : 'border border-line text-ink')}>{sel.in_masterlist ? '✓ Details match the member masterlist' : 'No match found in the member masterlist'}</p>
                <label className="mt-4 block text-xs text-muted">Remarks (required when rejecting)</label>
                <textarea name="remarks" rows={3} defaultValue={sel.note || ''} placeholder="Optional note to the student" className="input mt-1 w-full" />
                {sel.status === 'pending' ? (<>
                  <button
                    name="decision"
                    value="approved"
                    disabled={!sel.in_masterlist && !rec}
                    className="btn-primary mt-4 w-full justify-center py-3 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Approve &amp; Assign Member Role
                  </button>
                  <button name="decision" value="rejected" className="btn-secondary mt-3 w-full justify-center py-3">Reject Application</button>
                </>) : <p className="mt-4 text-center text-xs capitalize text-muted">This application was {sel.status}.</p>}
                <p className="mt-4 text-xs leading-relaxed text-muted">The student is notified and their status updates after your decision.</p>
              </form>
            ) : <p className="py-10 text-center text-sm text-muted">Select an application to review it.</p>}
          </aside>
        </div>
      </>
    );
  }
  if (tab === 'members') {
    const members = await listMembers(q);
    const per = 6, pages = Math.max(1, Math.ceil(members.length / per)), cur = Math.min(page, pages);
    return (
      <>
        <PageHeader title={head.title} sub={head.sub} />
        <div className="mb-5">{tabs}</div>
        <form className="mb-4"><input type="hidden" name="tab" value="members" /><div className="relative max-w-md"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" /><input name="q" defaultValue={q} placeholder="Search members..." className="input w-full pl-9" /></div></form>
        <div className="overflow-hidden rounded-xl border border-line bg-surface"><table className="w-full text-[13px]"><thead className="bg-tint"><tr><th className={th}>Name</th><th className={th}>Student no.</th><th className={th}>Year level</th><th className={th}>Joined</th></tr></thead>
          <tbody className="divide-y divide-line">{members.slice((cur - 1) * per, cur * per).map((m) => <tr key={m.id}><td className="px-4 py-3"><Link href={`/app/users/${m.id}`} className="hover:underline">{m.full_name}</Link></td><td className="px-4 py-3">{m.student_number}</td><td className="px-4 py-3">{m.year_level}</td><td className="px-4 py-3">{fmtDate(m.created_at)}</td></tr>)}{!members.length && <tr><td colSpan={4} className="px-4 py-10 text-center text-xs text-muted">No members.</td></tr>}</tbody></table></div>
        <Pagination page={cur} pages={pages} base="/app/officer/masterlist" params={{ tab: 'members', q }} />
      </>
    );
  }
  const [uploads, records] = await Promise.all([listUploads('member'), listRecords('member', q)]);
  return (
    <>
      <PageHeader title={head.title} sub={head.sub} />
      <div className="mb-5">{tabs}</div>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <UploadCard kind="member" title="Upload member masterlist" cols="student number, full name, program, year level" />
        <UploadHistory uploads={uploads} />
      </div>
      <div className="mt-6"><StoredRecords rows={records} q={q} page={page} base="/app/officer/masterlist" /></div>
    </>
  );
}
