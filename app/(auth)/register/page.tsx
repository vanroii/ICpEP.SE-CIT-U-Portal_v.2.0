import Link from 'next/link';
import { registerAction } from '@/lib/actions';
import { Field } from '@/components/ui';
import { AuthCard, H, InfoBox } from '@/components/AuthBits';

export const metadata = { title: 'Create account' };
export default function Register({ searchParams }: { searchParams: { error?: string } }) {
  return (
    <AuthCard title="Create your account" sub="Fill in your personal, academic and ICpEP membership details.">
      <form action={registerAction}>
        {searchParams.error && <div className="mb-2"><InfoBox error>{searchParams.error}</InfoBox></div>}
        <H>Personal information</H>
        <div className="space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-2"><Field label="First name"><input name="first_name" required placeholder="Juan" className="input" /></Field><Field label="Last name"><input name="last_name" required placeholder="Dela Cruz" className="input" /></Field></div>
          <Field label="Email"><input name="email" type="email" required placeholder="name@cit.edu" className="input" /></Field>
          <Field label="Contact number"><input name="contact" placeholder="+63 9XX XXX XXXX" className="input" /></Field>
        </div>
        <H>Academic information</H>
        <div className="space-y-3.5">
          <Field label="Student number"><input name="student_number" required placeholder="00-0000-000" className="input" /></Field>
          <div className="grid gap-3 sm:grid-cols-2"><Field label="Program"><select name="program" className="input"><option>Computer Engineering</option></select></Field><Field label="Year level"><select name="year_level" required defaultValue="" className="input"><option value="" disabled>Select</option><option>1st year</option><option>2nd year</option><option>3rd year</option><option>4th year</option><option>5th year</option></select></Field></div>
        </div>
        <H>ICpEP membership</H>
        <div className="space-y-2.5 text-[13px]">
          <label className="flex items-center gap-2.5"><input type="radio" name="membership" value="member" defaultChecked className="h-4 w-4 accent-brand" /> I am an ICpEP Member (verified against the member masterlist)</label>
          <label className="flex items-center gap-2.5"><input type="radio" name="membership" value="non_member" className="h-4 w-4 accent-brand" /> I am a CpE student, not yet a member (Non-Member)</label>
          <InfoBox>Membership is confirmed by an officer using the uploaded member masterlist. Until approved, your status shows as Non-Member.</InfoBox>
        </div>
        <H>Account security</H>
        <div className="space-y-3.5">
          <Field label="Password"><input name="password" type="password" required minLength={8} placeholder="At least 8 characters" className="input" /></Field>
          <Field label="Confirm password"><input name="confirm" type="password" required minLength={8} placeholder="Repeat password" className="input" /></Field>
          <label className="flex items-center gap-2.5 text-xs"><input type="checkbox" name="terms" defaultChecked className="h-4 w-4 accent-brand" /> I agree to the portal terms and data privacy notice</label>
          <button className="btn-primary h-[46px] w-full text-[13px]">Create Account</button>
        </div>
      </form>
      <p className="mt-4 text-center text-xs text-muted">Already have an account? <Link href="/login" className="font-semibold text-ink">Log in</Link></p>
    </AuthCard>
  );
}
