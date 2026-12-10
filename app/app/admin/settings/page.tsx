import { requireRole } from '@/lib/session';
import { getSettings } from '@/lib/data';
import { saveSettings } from '@/lib/actions';
import { PageHeader, UnderlineTabs } from '@/components/ui';
import { Switch } from '@/components/Bars';
export const metadata = { title: 'System Settings' };
const L = ({ children }: { children: React.ReactNode }) => <label className="mb-1 mt-3 block text-xs font-medium text-ink">{children}</label>;
const Save = () => <button className="mt-4 h-10 w-full rounded-lg bg-charcoal text-sm font-semibold text-white">Save</button>;
export default async function Settings({ searchParams }: { searchParams: { tab?: string } }) {
  await requireRole(['admin']);
  const s = await getSettings(); const tab = searchParams.tab || 'general';
  const t = (k: string, l: string) => ({ key: k, label: l, href: `/app/admin/settings?tab=${k}` });
  const o = s.organization as any, ac = s.access as any;
  const AccessFields = (
    <>
      <div className="space-y-3.5"><Switch right name="open_registration" on={ac.open_registration} label="Allow new account registration" /><Switch right name="require_email_verification" on={ac.require_email_verification} label="Require email verification" /><Switch right name="allow_mail" on={ac.allow_mail !== false} label="Allow officer–faculty mail" /><Switch right name="maintenance" on={!!ac.maintenance} label="Maintenance mode (public pages stay visible)" /></div>
      <div className="mt-4 border-t border-line" />
      <L>Default role for new accounts</L><select name="default_role" defaultValue={ac.default_role || 'non_member'} className="input"><option value="non_member">Student (Non-Member)</option><option value="member">Student (Member)</option></select>
      <L>Session timeout</L><select name="session_timeout" defaultValue={ac.session_timeout || '60'} className="input">{['30', '60', '120', '240'].map((m) => <option key={m} value={m}>{m} minutes</option>)}</select>
    </>
  );
  return (
    <>
      <PageHeader title="System Settings" sub="Organization information, access and notification settings." />
      <div className="mb-5"><UnderlineTabs current={tab} items={[t('general', 'General'), t('landing', 'Landing Page'), t('access', 'Access'), t('notifications', 'Notifications'), t('email', 'Email')]} /></div>
      {tab === 'general' && (
        <div className="grid items-start gap-5 lg:grid-cols-2">
          <form action={saveSettings} encType="multipart/form-data" className="card p-5"><input type="hidden" name="section" value="organization" />
            <h2 className="text-[17px] font-bold text-ink">Organization information</h2>
            <L>Organization name</L><input name="name" defaultValue={o.name} className="input" />
            <L>Contact email</L><input name="email" defaultValue={o.email} className="input" />
            <L>Contact phone</L><input name="phone" defaultValue={o.phone} className="input" />
            <L>Office address</L><input name="office" defaultValue={o.office} className="input" />
            <L>Facebook URL</L><input name="facebook" defaultValue={o.facebook} className="input" />
            <L>TikTok URL</L><input name="tiktok" defaultValue={o.tiktok} className="input" />
            <div className="mt-3 flex items-center gap-3"><span className="flex h-16 w-16 items-center justify-center bg-gradient-to-br from-brand-light to-tint text-xs text-muted">Logo</span><label className="btn-secondary h-10 cursor-pointer">Upload Logo<input type="file" name="logo" accept="image/*" className="sr-only" /></label></div>
            <Save /></form>
          <form action={saveSettings} className="card p-5"><input type="hidden" name="section" value="access" /><h2 className="mb-3 text-[17px] font-bold text-ink">Access &amp; registration</h2>{AccessFields}<Save /></form>
        </div>)}
      {tab !== 'general' && (
        <form action={saveSettings} className="card max-w-xl p-5"><input type="hidden" name="section" value={tab} />
          {tab === 'landing' && <><L>Hero headline</L><textarea name="headline" rows={2} defaultValue={s.landing.headline} className="input" /><L>Hero subtitle</L><textarea name="subtitle" rows={3} defaultValue={s.landing.subtitle} className="input" /><L>Announcement bar</L><input name="announcement" defaultValue={s.landing.announcement} className="input" /><div className="mt-4"><Switch right name="show_stats" on={s.landing.show_stats} label="Show statistics on the landing page" /></div></>}
          {tab === 'access' && <><h2 className="mb-3 text-[17px] font-bold text-ink">Access &amp; registration</h2>{AccessFields}<div className="mt-4"><Switch right name="member_only_events" on={ac.member_only_events} label="Enable member-only events" /></div></>}
          {tab === 'notifications' && <div className="space-y-3.5"><Switch right name="likes" on={s.notifications.likes} label="Notify on likes" /><Switch right name="events" on={s.notifications.events} label="Notify on event updates" /><Switch right name="messages" on={s.notifications.messages} label="Notify on new messages" /><Switch right name="membership" on={s.notifications.membership} label="Notify on membership decisions" /></div>}
          {tab === 'email' && <>{Object.entries(s.email).map(([k, v]) => <div key={k}><L>{k.replace('_', ' ').replace(/^\w/, (c) => c.toUpperCase())}</L><input name={k} defaultValue={v as string} className="input" /></div>)}</>}
          <Save /></form>)}
    </>
  );
}
