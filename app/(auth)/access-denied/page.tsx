import Link from 'next/link';
import { logoutAction } from '@/lib/actions';
import { AuthCard } from '@/components/AuthBits';
export const metadata = { title: 'Access denied' };
export default function Page() {
  return (
    <AuthCard title="Access denied" sub="Your account does not have permission to view this page, or it has been deactivated.">
      <div className="flex gap-2"><Link href="/app/home" className="btn-primary h-[40px] flex-1">Go to my home</Link><form action={logoutAction} className="flex-1"><button className="btn-secondary h-[40px] w-full">Log out</button></form></div>
    </AuthCard>
  );
}
