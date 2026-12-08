import { updatePasswordAction } from '@/lib/actions';
import { Field } from '@/components/ui';
import { AuthCard, InfoBox } from '@/components/AuthBits';
export const metadata = { title: 'Set new password' };
export default function Page({ searchParams }: { searchParams: { error?: string } }) {
  return (
    <AuthCard title="Set a new password" sub="Use at least 8 characters with a number and a symbol.">
      <form action={updatePasswordAction} className="space-y-4">{searchParams.error && <InfoBox error>{searchParams.error}</InfoBox>}<Field label="New password"><input name="password" type="password" required minLength={8} className="input" placeholder="At least 8 characters" /></Field><Field label="Confirm password"><input name="confirm" type="password" required minLength={8} className="input" placeholder="Repeat password" /></Field><button className="btn-primary h-[46px] w-full text-[13px]">Update Password</button></form>
    </AuthCard>
  );
}
