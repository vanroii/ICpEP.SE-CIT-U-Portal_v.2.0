import Link from 'next/link';
import { Logo } from './ui';
import { ThemeToggle } from './Theme';
import { PublicNavLinks } from './PublicNav';
import { getProfile } from '@/lib/session';
import { getSettings } from '@/lib/data';

const quick: [string, string][] = [['Home', '/'], ['Events', '/events'], ['News & Announcements', '/news'], ['About', '/about'], ['Officers', '/about#officers']];

export async function PublicShell({ children }: { children: React.ReactNode }) {
  const [me, s] = await Promise.all([getProfile(), getSettings()]);
  const o = s.organization;
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <header className="sticky top-0 z-30 border-b border-line bg-surface">
        <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-16">
          <Link href="/" className="flex items-center gap-2.5"><Logo size={40} /><span className="text-[17px] font-bold tracking-tight text-ink">ICpEP.SE CIT-U</span></Link>
          <PublicNavLinks />
          <div className="flex items-center gap-2.5">
            {me ? <Link href={me.role === 'admin' ? '/app/admin' : '/app/home'} className="btn-primary h-10 px-5">Go to portal</Link> : <><Link href="/login" className="btn-secondary h-10 px-5 text-[13px]">Log In</Link><Link href="/register" className="btn-primary h-10 px-5 text-[13px]">Register</Link></>}
          </div>
        </div>
        <nav className="flex gap-4 overflow-x-auto border-t border-line px-5 py-2 md:hidden">{[['Home', '/'], ['Events', '/events'], ['News', '/news'], ['About', '/about'], ['Officers', '/about#officers'], ['Contact', '/contact']].map(([l, h]) => <Link key={l} href={h} className="whitespace-nowrap text-xs text-muted">{l}</Link>)}</nav>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="footer-grad text-white">
        <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-10 sm:px-8 md:grid-cols-[1.3fr_1fr_1fr_1.2fr] lg:px-16">
          <div><p className="text-[17px] font-bold">ICpEP.SE CIT-U</p><p className="mt-3 max-w-xs text-[13px] leading-relaxed text-white/85">Institute of Computer Engineers of the Philippines – Student Edition, Cebu Institute of Technology – University</p></div>
          <div><p className="mb-3 text-sm font-semibold">Quick Links</p><ul className="space-y-2 text-[13px] text-white/85">{quick.map(([l, h]) => <li key={l}><Link href={h} className="hover:underline">{l}</Link></li>)}</ul></div>
          <div><p className="mb-3 text-sm font-semibold">Account</p><ul className="space-y-2 text-[13px] text-white/85"><li><Link href="/login" className="hover:underline">Log In</Link></li><li><Link href="/register" className="hover:underline">Register</Link></li><li><Link href="/forgot-password" className="hover:underline">Forgot Password</Link></li></ul></div>
          <div><p className="mb-3 text-sm font-semibold">Contact</p><ul className="space-y-2 text-[13px] text-white/85"><li>{o.email}</li><li>{o.office}</li><li><Link href="/contact" className="hover:underline">Facebook · Instagram</Link></li></ul></div>
        </div>
      </footer>
      <div className="fixed bottom-5 right-5 z-40 rounded-full shadow-pop">
        <ThemeToggle />
      </div>
    </div>
  );
}
