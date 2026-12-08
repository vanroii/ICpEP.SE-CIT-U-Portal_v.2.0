import Link from 'next/link';
import { requireRole } from '@/lib/session';
import { listApplications, listMembers, listUploads } from '@/lib/data';
import { reviewApplication } from '@/lib/actions';
import { PageHeader, Pill, SearchForm, Table, Tabs } from '@/components/ui';
import { UploadPanel } from '@/components/MasterlistView';
import { fmtDate } from '@/lib/utils';
export const metadata = { title: 'Masterlist & Membership' };
export default async function Page({ searchParams }: { searchParams: { tab?: string; q?: string } }) {
  await requireRole(['officer', 'admin']);
  const tab = searchParams.tab || 'applications', q = searchParams.q || '';
  const [apps, members, uploads] = await Promise.all([listApplications(tab === 'history' ? 'all' : 'pending', q), listMembers(q), listUploads('member')]);
  const rows = tab === 'history' ? apps.filter((a) => a.status !== 'pending') : apps;
  const t = (k: string, l: string, count?: number) => ({ key: k, label: l, count, href: `/app/officer/masterlist?tab=${k}` });
  return (
    <>
      <PageHeader title="Masterlist & Membership" sub="Verify applications against the masterlist and manage members." />
      <Tabs current={tab} items={[t('applications', 'Pending applications', apps.filter((a) => a.status === 'pending').length), t('members', 'Members', members.length), t('history', 'History'), t('upload', 'Masterlist upload')]} />
      {tab === 'upload' ? <UploadPanel kind="member" uploads={uploads} /> : tab === 'members' ? (
        <><div className="mb-4"><SearchForm action="/app/officer/masterlist" q={q} placeholder="Search members…" extra={<input type="hidden" name="tab" value="members" />} /></div>
          <Table head={['Name', 'Student no.', 'Year', 'Joined']} empty={!members.length}>{members.map((m) => <tr key={m.id}><td className="td"><Link href={`/app/users/${m.id}`} className="font-medium hover:text-brand-dark">{m.full_name}</Link></td><td className="td text-muted">{m.student_number}</td><td className="td text-muted">{m.year_level}</td><td className="td text-muted">{fmtDate(m.created_at)}</td></tr>)}</Table></>
      ) : (
        <Table head={['Applicant', 'Student no.', 'Year', 'Masterlist', 'Status', '']} empty={!rows.length}>
          {rows.map((a) => (
            <tr key={a.id}><td className="td font-medium">{a.name}</td><td className="td text-muted">{a.student_number}</td><td className="td text-muted">{a.year_level}</td><td className="td"><Pill tone={a.in_masterlist ? 'ok' : 'warn'}>{a.in_masterlist ? 'Found' : 'Not found'}</Pill></td>
              <td className="td"><Pill tone={a.status === 'approved' ? 'ok' : a.status === 'rejected' ? 'bad' : 'brand'}>{a.status}</Pill></td>
              <td className="td">{a.status === 'pending' && <form action={reviewApplication} className="flex justify-end gap-1.5"><input type="hidden" name="id" value={a.id} /><input type="hidden" name="user_id" value={a.user_id} /><input type="hidden" name="back" value="/app/officer/masterlist" /><button name="decision" value="approved" className="btn-primary btn-sm">Approve</button><button name="decision" value="rejected" className="btn-danger btn-sm">Reject</button></form>}</td></tr>
          ))}
        </Table>
      )}
    </>
  );
}
