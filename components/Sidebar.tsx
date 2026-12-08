'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogOut, X } from 'lucide-react';
import { useState } from 'react';
import { Avatar, Logo } from './ui';
import { cn, roleLabel, roleName } from '@/lib/utils';
import { logoutAction } from '@/lib/actions';
import type { NavItem } from '@/lib/nav';

const sub: Record<string, string> = { non_member: 'Non-Member', member: 'ICpEP Member', officer: 'ICpEP Officer', faculty: 'Faculty Adviser', admin: 'Administrator' };
export function Sidebar({ items, name, role, avatar, position }: { items: NavItem[]; name: string; role: string; avatar?: string | null; position?: string | null }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const active = (h: string) => path === h || (h !== '/app/home' && h !== '/app/admin' && path.startsWith(h + '/'));
  return (
    <>
      <button aria-label="Open menu" onClick={() => setOpen(true)} className="fixed left-3 top-3 z-30 flex h-10 w-10 items-center justify-center rounded-lg bg-charcoal text-white shadow-pop lg:hidden">☰</button>
      {open && <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={cn('nav-grad fixed inset-y-0 left-0 z-50 flex w-[248px] flex-col text-white transition-transform lg:translate-x-0', open ? 'translate-x-0' : '-translate-x-full')}>
        <div className="flex items-center gap-3 px-5 pb-4 pt-5">
          <Logo size={40} />
          <div className="leading-tight">
            <p className="text-sm font-bold">ICpEP.SE</p>
            <p className="text-[11px] text-white/65">CIT-U Portal</p>
          </div>
          <button aria-label="Close menu" onClick={() => setOpen(false)} className="ml-auto text-white/70 lg:hidden"><X size={18} /></button>
        </div>
        <div className="mx-5 mb-10"><span className="inline-block rounded-full bg-white px-3 py-1 text-[10px] font-semibold text-charcoal">{roleLabel[role]}</span></div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3">
          {items.map((it) => (
            <Link key={it.href} href={it.href} onClick={() => setOpen(false)} className={cn('flex items-center justify-between rounded-lg px-3 py-2.5 text-[13px] font-medium transition', active(it.href) ? 'bg-gradient-to-r from-brand to-brand-dark text-white shadow-md' : 'text-white/75 hover:bg-white/10 hover:text-white')}>
              {it.label}
              {!!it.badge && <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-charcoal">{it.badge}</span>}
            </Link>
          ))}
        </nav>
        <div className="space-y-2 border-t border-white/10 p-3">
          <Link href="/app/profile" className="flex items-center gap-3 rounded-lg bg-white/10 p-2.5 hover:bg-white/15">
            <Avatar name={name} src={avatar} size={34} />
            <div className="min-w-0 leading-tight">
              <p className="truncate text-[13px] font-semibold">{name}</p>
              <p className="truncate text-[11px] text-white/65">{position ? `${roleLabel[role].replace('Faculty / Adviser','Faculty')} · ${position}`.replace(/^ICpEP Officer · /, 'ICpEP Officer · ') : sub[role]}</p>
            </div>
          </Link>
          <form action={logoutAction}>
            <button className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-[13px] font-medium text-white/85 hover:bg-white/10"><LogOut size={15} /> Log out</button>
          </form>
        </div>
      </aside>
    </>
  );
}
