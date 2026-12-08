import { requireRole } from '@/lib/session';
import { getSettings } from '@/lib/data';
import { saveSettings } from '@/lib/actions';
import { Field, PageHeader, Tabs } from '@/components/ui';
export const metadata = { title: 'System Settings' };
const Toggle = ({ name, label, on }: { name: string; label: string; on: boolean }) => <label className="flex items-center justify-between gap-4 rounded-lg border border-line px-4 py-3 text-[13px]">{label}<input type="checkbox" name={name} defaultChecked={on} className="h-4 w-4 accent-brand" /></label>;
export default async function Settings({ searchParams }: { searchParams: { tab?: string } }) {
  await requireRole(['admin']);
  const s = await getSettings(); const tab = searchParams.tab || 'organization';
  const t = (k: string, l: string) => ({ key: k, label: l, href: `/app/admin/settings?tab=${k}` });
  return (
    <>
      <PageHeader title="System settings" />
      <Tabs current={tab} items={[t('organization', 'General'), t('landing', 'Landing Page'), t('access', 'Access'), t('notifications', 'Notifications'), t('email', 'Email')]} />
      <form action={saveSettings} className="card max-w-3xl space-y-4 p-6"><input type="hidden" name="section" value={tab} />
        {tab === 'organization' && Object.entries(s.organization).map(([k, v]) => <Field key={k} label={k.replace('_', ' ').replace(/^\w/, (c) => c.toUpperCase())}><input name={k} defaultValue={v as string} className="input" /></Field>)}
        {tab === 'landing' && <><Field label="Hero headline"><textarea name="headline" rows={2} defaultValue={s.landing.headline} className="input" /></Field><Field label="Hero subtitle"><textarea name="subtitle" rows={3} defaultValue={s.landing.subtitle} className="input" /></Field><Field label="Announcement bar"><input name="announcement" defaultValue={s.landing.announcement} className="input" /></Field><Toggle name="show_stats" label="Show statistics on the landing page" on={s.landing.show_stats} /></>}
        {tab === 'access' && <><Toggle name="open_registration" label="Allow new sign-ups" on={s.access.open_registration} /><Toggle name="require_email_verification" label="Require email verification" on={s.access.require_email_verification} /><Toggle name="member_only_events" label="Enable member-only events" on={s.access.member_only_events} /></>}
        {tab === 'notifications' && <><Toggle name="likes" label="Notify on likes" on={s.notifications.likes} /><Toggle name="events" label="Notify on event updates" on={s.notifications.events} /><Toggle name="messages" label="Notify on new messages" on={s.notifications.messages} /><Toggle name="membership" label="Notify on membership decisions" on={s.notifications.membership} /></>}
        {tab === 'email' && Object.entries(s.email).map(([k, v]) => <Field key={k} label={k.replace('_', ' ').replace(/^\w/, (c) => c.toUpperCase())}><input name={k} defaultValue={v as string} className="input" /></Field>)}
        <div className="flex justify-end"><button className="btn-primary">Save settings</button></div>
      </form>
    </>
  );
}
