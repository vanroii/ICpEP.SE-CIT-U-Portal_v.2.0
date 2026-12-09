import { AuthCard } from '@/components/AuthBits';
import { ResetForm } from '@/components/ResetForm';
export const metadata = { title: 'Set new password' };
export default function Page({ searchParams }: { searchParams: { error?: string } }) {
  return (<AuthCard title="Set a new password" sub="Choose a strong password for your account."><ResetForm error={searchParams.error} /></AuthCard>);
}
