import Link from 'next/link';
import { forgotPasswordAction } from '@/lib/actions';
import { Field } from '@/components/ui';
import { AuthCard } from '@/components/AuthBits';
export const metadata = { title: 'Reset password' };
export default function Page() {
  return (
    <AuthCard title="Reset your password" sub="Enter your account email. We will send a reset link.">
      <form action={forgotPasswordAction} className="space-y-4"><Field label="Email"><input name="email" type="email" required className="input" placeholder="name@cit.edu" /></Field><button className="btn-primary h-[46px] w-full text-[13px]">Send Reset Link</button></form>
      <p className="mt-5 text-center text-[13px]"><Link href="/login" className="font-medium text-ink">Back to Log In</Link></p>
    </AuthCard>
  );
}
