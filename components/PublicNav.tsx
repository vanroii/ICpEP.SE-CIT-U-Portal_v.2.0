'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const links: [string, string][] = [['Home', '/'], ['Events', '/events'], ['News', '/news'], ['About', '/about'], ['Officers', '/about#officers'], ['Contact', '/contact']];
export function PublicNavLinks() {
  const path = usePathname();
  const on = (h: string) => h === '/' ? path === '/' : h.includes('#') ? false : path === h || path.startsWith(h + '/') || (h === '/news' && path.startsWith('/announcements'));
  return (
    <nav className="hidden items-center gap-8 md:flex">
      {links.map(([l, h]) => <Link key={l} href={h} className={cn('text-[13px] transition hover:text-ink', on(h) ? 'font-semibold text-ink' : 'text-muted')}>{l}</Link>)}
    </nav>
  );
}
