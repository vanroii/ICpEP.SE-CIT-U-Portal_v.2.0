import Link from 'next/link';
import { requireProfile } from '@/lib/session';
import { myApplication } from '@/lib/data';
import { cancelApplication } from '@/lib/actions';
import { PageHeader } from '@/components/ui';
import { fmtDate } from '@/lib/utils';
export const metadata = { title: 'Membership Status' };
export default async function Status({ searchParams }: { searchParams: { state?: string } }) {
  const me = await requireProfile();
  const app = await myApplication(me);
  const state = (me.role !== 'non_member' ? 'member' : app?.status === 'rejected' ? 'rejected' : app?.status === 'pending' ? 'pending' : searchParams.state || 'pending') as 'pending' | 'member' | 'rejected';
  const submitted = app ? fmtDate(app.created_at) : 'Mar 10';
  const cfg = {
    pending: { pill: 'Pending', title: 'Pending review', text: `Your application was submitted on ${submitted} and is waiting for an officer to review it.` },
    member: { pill: 'Member', title: 'Approved', text: 'You are now an ICpEP Member. Member-only events and content are unlocked and your profile shows Member status.' },
    rejected: { pill: 'Rejected', title: 'Not approved', text: `Your details were not found in the member masterlist. You may correct your details and apply again.` },
  }[state];
  return (
    <div>
      <PageHeader title="Membership application status" sub="The three states a student sees after applying." />
      <div className="grid gap-5 md:grid-cols-3">
        <div className="card p-6">
          <span className="inline-block rounded-full bg-brand px-2.5 py-0.5 text-[11px] font-medium text-white">{cfg.pill}</span>
          <h2 className="mt-3 text-[22px] font-bold text-ink">{cfg.title}</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">{cfg.text}</p>
          <div className="mt-4">
            {state === 'pending' && app && <form action={cancelApplication}><input type="hidden" name="id" value={app.id} /><button className="btn-secondary w-full justify-center">Cancel Application</button></form>}
            {state === 'member' && <Link href="/app/home" className="btn-primary w-full justify-center">Go to Member Home</Link>}
            {state === 'rejected' && <Link href="/app/membership" className="btn-primary w-full justify-center">Re-apply</Link>}
          </div>
        </div>
      </div>
    </div>
  );
}
