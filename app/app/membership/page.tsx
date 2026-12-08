import { redirect } from 'next/navigation';
import { requireProfile } from '@/lib/session';
import { myApplication } from '@/lib/data';
import { applyMembership } from '@/lib/actions';
import { Field, PageHeader } from '@/components/ui';
export const metadata = { title: 'Apply for Membership' };
export default async function Membership() {
  const me = await requireProfile();
  if (me.role !== 'non_member') redirect('/app/membership/status?state=member');
  const app = await myApplication(me);
  if (app && app.status === 'pending') redirect('/app/membership/status?state=pending');
  const step = (on: boolean, t: string, s: string) => <li className="flex gap-3"><span className={`mt-1 h-3 w-3 shrink-0 rounded-full border-2 ${on ? 'border-brand bg-brand' : 'border-brand bg-surface'}`} /><span className="leading-tight"><span className="block text-xs font-medium">{t}</span><span className="text-[11px] text-muted">{s}</span></span></li>;
  return (
    <>
      <PageHeader title="Apply for ICpEP Membership" sub="Submit your application. An officer verifies it against the member masterlist." />
      {app?.status === 'rejected' && <p className="mb-4 rounded-lg border border-red-400/50 bg-red-500/10 px-4 py-3 text-xs text-red-600 dark:text-red-300">Your previous application was not approved. Please check your details and apply again.</p>}
      <div className="grid gap-5 lg:grid-cols-[1fr_290px]">
        <form action={applyMembership} className="card self-start space-y-4 p-5">
          <h2 className="text-base font-semibold">Application form</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name"><input readOnly value={me.full_name} className="input" /></Field>
            <Field label="Student number"><input name="student_number" required defaultValue={me.student_number || ''} placeholder="00-0000-000" className="input" /></Field>
            <Field label="Program"><select name="program" defaultValue={me.program || 'Computer Engineering'} className="input"><option>{me.program || 'Computer Engineering'}</option></select></Field>
            <Field label="Year level"><select name="year_level" defaultValue={me.year_level || '3rd year'} className="input">{['1st year', '2nd year', '3rd year', '4th year', '5th year'].map((y) => <option key={y}>{y}</option>)}</select></Field>
          </div>
          <Field label="Member ID / reference (if any)"><input name="member_ref" placeholder="Optional" className="input" /></Field>
          <Field label="Remarks to officers"><textarea name="note" rows={3} placeholder="Optional message" className="input" /></Field>
          <label className="flex items-center gap-2 text-xs"><input type="checkbox" required defaultChecked className="h-4 w-4 accent-brand" /> I confirm my details are correct</label>
          <button className="btn h-10 w-full bg-charcoal text-[13px] text-white hover:bg-charcoal/90 dark:border dark:border-line">Submit Application</button>
        </form>
        <aside className="card self-start p-4"><h2 className="text-[15px] font-semibold">Application status</h2><ul className="mt-4 space-y-3.5">{step(true, 'Submitted', 'Application received')}{step(false, 'Under review', 'Officer checks the masterlist')}{step(false, 'Decision', 'Approved or rejected')}</ul><p className="mt-4 border-t border-line pt-3 text-[11px] text-muted">You will receive a notification when your status changes.</p></aside>
      </div>
    </>
  );
}
