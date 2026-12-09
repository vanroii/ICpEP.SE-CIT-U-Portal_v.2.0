import Link from 'next/link';
import { logoutAction } from '@/lib/actions';
export const metadata = { title: 'Access denied' };
export default function Page() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-bg px-4">
      <div className="card w-full max-w-[540px] px-10 py-12 text-center shadow-pop">
        <p className="text-[56px] font-extrabold leading-none text-muted">403</p>
        <h1 className="mt-5 text-2xl font-bold tracking-tight text-ink">Access denied</h1>
        <p className="mx-auto mt-3 max-w-[400px] text-[13px] leading-relaxed text-muted">Your role does not have permission to open this page. Go back to your home page or contact an administrator.</p>
        <Link href="/app/home" className="btn-primary mt-5 inline-flex h-11 px-6">Back to Home</Link>
        <form action={logoutAction} className="mt-5"><button className="text-[13px] font-medium text-ink hover:underline">Log Out</button></form>
      </div>
    </main>
  );
}
