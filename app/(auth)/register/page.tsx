import Link from 'next/link';
import { AuthCard } from '@/components/AuthBits';
import { RegisterForm } from '@/components/RegisterForm';

export const metadata = { title: 'Create account' };
export default function Register({ searchParams }: { searchParams: { error?: string } }) {
  return (
    <AuthCard title="Create your account" sub="Register as a student or faculty member of the CIT-U CpE portal.">
      <RegisterForm error={searchParams.error} />
      <p className="mt-4 text-center text-xs text-muted">Already have an account? <Link href="/login" className="font-semibold text-ink">Log in</Link></p>
    </AuthCard>
  );
}
