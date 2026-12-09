import Link from 'next/link';
import { Avatar } from './ui';
import { UnderlineTabs } from './ui';
import { fmtDate, roleName } from '@/lib/utils';
import type { Profile } from '@/lib/types';

const Box = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="rounded-xl border border-line bg-tint/40 p-4"><h2 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-muted">{title}</h2>{children}</section>
);
const RolePill = ({ children }: { children: React.ReactNode }) => (
  <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-xs text-ink"><span className="h-2 w-2 rounded-full bg-brand" />{children}</span>
);

export function ProfileCard({ user, activity = [], actions, self = false, base = '/app/profile', tab = 'about', mutual = [] }: { user: Profile; activity?: string[]; actions?: React.ReactNode; self?: boolean; base?: string; tab?: string; mutual?: string[] }) {
  const handle = '@' + (user.email.split('@')[0] || user.full_name.toLowerCase().replace(/\s+/g, '.'));
  const isMember = user.role !== 'non_member';
  const roles = [isMember && user.role === 'member' ? 'Member' : roleName[user.role], user.role === 'non_member' || user.role === 'member' ? 'CpE Student' : null, user.officer_position].filter(Boolean) as string[];
  const link = (k: string) => `${base}?tab=${k}`;
  return (
    <div className="mx-auto max-w-[900px] overflow-hidden rounded-[20px] border border-line bg-surface shadow-card">
      <div className="hero-grad relative h-[180px]">
        {user.banner_url ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={user.banner_url} alt="" className="h-full w-full object-cover" /> : <span className="absolute inset-0 flex items-center justify-center text-xs text-white/70">Banner image</span>}
      </div>
      <div className="px-7 pb-7">
        <div className="-mt-[58px] flex items-start justify-between gap-3">
          <span className="rounded-full border-[5px] border-surface bg-surface"><Avatar name={user.full_name} src={user.avatar_url} size={110} dot /></span>
          <div className="mt-[72px] flex gap-2">{actions}</div>
        </div>
        <h1 className="mt-3 text-[28px] font-bold leading-tight text-ink">{user.full_name}</h1>
        <p className="mt-1 text-sm text-muted">{handle}{user.program && <> &nbsp;·&nbsp; {user.program}</>}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {user.role !== 'admin' && <span className="rounded-full bg-tint px-3 py-1 text-[11px] font-medium text-ink">{user.role === 'faculty' ? 'Faculty Adviser' : user.role === 'officer' ? 'ICpEP Officer' : 'CpE Student'}</span>}
          {user.role === 'admin' && <span className="rounded-full bg-tint px-3 py-1 text-[11px] font-medium text-ink">Administrator</span>}
          {(user.role === 'member' || user.role === 'officer') && <span className="rounded-full bg-brand px-3 py-1 text-[11px] font-medium text-white">ICpEP Member</span>}
          <span className="rounded-full border border-line px-3 py-1 text-[11px] font-medium text-ink">{self ? 'Online' : 'Active 2h ago'}</span>
        </div>
        <div className="mt-6"><UnderlineTabs current={tab} items={[{ key: 'about', label: 'About', href: link('about') }, { key: 'activity', label: 'Activity', href: link('activity') }, { key: 'mutual', label: 'Mutual events', href: link('mutual') }]} /></div>
        <div className="mt-5 grid gap-4 md:grid-cols-[1fr_300px]">
          <div className="space-y-4">
            {tab === 'about' && <>
              <Box title="About me"><p className="text-sm leading-relaxed text-ink">{user.bio || 'No bio yet.'}</p></Box>
              <Box title="Recent activity"><ul className="space-y-2 text-sm text-ink">{activity.length ? activity.map((a, i) => <li key={i}>{a}</li>) : <li className="text-muted">No recent activity.</li>}</ul></Box>
            </>}
            {tab === 'activity' && <Box title="Recent activity"><ul className="space-y-2 text-sm text-ink">{activity.length ? activity.map((a, i) => <li key={i}>{a}</li>) : <li className="text-muted">No recent activity.</li>}</ul></Box>}
            {tab === 'mutual' && <Box title="Mutual events"><ul className="space-y-2 text-sm text-ink">{mutual.length ? mutual.map((a, i) => <li key={i}>{a}</li>) : <li className="text-muted">{self ? 'Mutual events appear when you view another member’s profile.' : 'No mutual events yet.'}</li>}</ul></Box>}
          </div>
          <div className="space-y-3.5">
            <Box title="Member since"><p className="text-sm text-ink">{fmtDate(user.created_at, { month: 'long', day: 'numeric', year: 'numeric' })}</p></Box>
            <Box title="Roles"><div className="flex flex-wrap gap-2">{roles.map((r) => <RolePill key={r}>{r}</RolePill>)}</div></Box>
            {(user.program || user.year_level) && <Box title="Program & year"><p className="text-sm text-ink">{[user.program, user.year_level].filter(Boolean).join(' · ')}</p></Box>}
            {!self && <Box title="Contact"><p className="text-sm text-muted">Hidden by privacy settings</p></Box>}
            {self && <Box title="Contact (only you can see this)"><p className="text-sm leading-relaxed text-ink">{user.email}{user.contact && <><br />{user.contact}</>}</p></Box>}
          </div>
        </div>
      </div>
    </div>
  );
}
