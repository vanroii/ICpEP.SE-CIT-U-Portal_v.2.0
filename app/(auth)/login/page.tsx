import Link from 'next/link';
import { demoLogin, loginAction } from '@/lib/actions';
import { hasSupabase } from '@/lib/env';
import { Field } from '@/components/ui';
import { AuthCard, InfoBox } from '@/components/AuthBits';
import { roleLabel } from '@/lib/utils';
import type { Role } from '@/lib/types';

export const metadata = { title: 'Log in' };
export default function Login({ searchParams }: { searchParams: { next?: string; error?: string; ok?: string } }) {
  const err = searchParams.error;
  return (
    <>
      <AuthCard title="Welcome back" sub="Enter your email or student number and password.">
        <form action={loginAction} className="space-y-4">
          <input type="hidden" name="next" value={searchParams.next || ''} />
          {err && <InfoBox error>{err.startsWith('Invalid') ? 'Invalid credentials or inactive account. Check your details or contact an administrator.' : err}</InfoBox>}
          {searchParams.ok && <InfoBox>{searchParams.ok}</InfoBox>}
          <Field label="Email or student number"><input name="identifier" required autoComplete="username" placeholder="name@cit.edu or 00-0000-000" className="input" /></Field>
          <Field label="Password"><input name="password" type="password" required autoComplete="current-password" placeholder="Enter password" className="input" /></Field>
          {!err && <div className="flex items-center justify-between text-xs"><label className="flex items-center gap-2 text-ink"><input type="checkbox" name="remember" className="h-4 w-4 accent-brand" /> Remember me</label><Link href="/forgot-password" className="font-medium text-ink">Forgot password?</Link></div>}
          <button className="btn-primary h-[46px] w-full text-[13px]">Log In</button>
          {!err && <InfoBox>After login you are taken to your role-based home: the Home feed for students, members, officers and faculty, or the dashboard for administrators.</InfoBox>}
        </form>
        <p className="mt-5 text-center text-xs text-muted">{err ? <>Forgot your password? <Link href="/forgot-password" className="font-semibold text-ink">Reset it</Link></> : <>New to the portal? <Link href="/register" className="font-semibold text-ink">Create an account</Link></>}</p>
      </AuthCard>
      {!hasSupabase && (
        <div className="mt-5 rounded-2xl border border-dashed border-line bg-surface p-5">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-wide text-muted">Demo mode · Supabase keys not set – preview a role</p>
          <div className="grid gap-2">{(['non_member', 'member', 'officer', 'faculty', 'admin'] as Role[]).map((r) => <form key={r} action={demoLogin.bind(null, r)}><button className="btn-secondary w-full justify-between">{roleLabel[r]} <span aria-hidden>→</span></button></form>)}</div>
        </div>
      )}
    </>
  );
}
