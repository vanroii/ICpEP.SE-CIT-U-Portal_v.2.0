import Link from 'next/link';
import { loginAction } from '@/lib/actions';
import { Field } from '@/components/ui';
import { AuthCard, InfoBox } from '@/components/AuthBits';
import { PasswordInput } from '@/components/PasswordInput';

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
          <Field label="Password"><PasswordInput name="password" required autoComplete="current-password" placeholder="Enter password" /></Field>
          {!err && <div className="flex items-center justify-between text-xs"><label className="flex items-center gap-2 text-ink"><input type="checkbox" name="remember" className="h-4 w-4 accent-brand" /> Remember me</label><Link href="/forgot-password" className="font-medium text-ink">Forgot password?</Link></div>}
          <button className="btn-primary h-[46px] w-full text-[13px]">Log In</button>
        </form>
        <p className="mt-5 text-center text-xs text-muted">{err ? <>Forgot your password? <Link href="/forgot-password" className="font-semibold text-ink">Reset it</Link></> : <>New to the portal? <Link href="/register" className="font-semibold text-ink">Create an account</Link></>}</p>
      </AuthCard>
    </>
  );
}
