import Link from 'next/link';
import { resendEmailAction } from '@/lib/actions';
import { AuthCard } from '@/components/AuthBits';
export const metadata = { title: 'Check your email' };
export default function Page({ searchParams }: { searchParams: { email?: string; mode?: string; sent?: string } }) {
  const email = searchParams.email || 'name@cit.edu';
  return (
    <AuthCard title="Check your email" sub={`A message was sent to ${email}. Open the link to verify your account or reset your password.`}>
      <div className="flex h-[78px] items-center justify-center rounded bg-tint text-[11px] text-muted dark:bg-surface3">Email illustration</div>
      <a href="https://mail.google.com" target="_blank" rel="noreferrer" className="btn-primary mt-5 h-[40px] w-full text-[13px]">Open Email App</a>
      {searchParams.sent && <p className="mt-2 text-center text-xs text-emerald-600">Email re-sent.</p>}
      <form action={resendEmailAction}><input type="hidden" name="email" value={searchParams.email || ''} /><button className="btn-secondary mt-3 h-[40px] w-full text-[13px]">Resend Email</button></form>
      <p className="mt-4 text-center text-xs text-muted">Wrong address? <Link href={searchParams.mode === 'reset' ? '/forgot-password' : '/register'} className="font-semibold text-ink">Change email</Link></p>
    </AuthCard>
  );
}
