'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Activity,
  BarChart3,
  BookOpen,
  Calendar,
  ClipboardList,
  Contact,
  Home,
  LayoutDashboard,
  LogOut,
  Mail,
  Newspaper,
  ScrollText,
  Settings,
  Shield,
  ShieldAlert,
  User,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Avatar, Logo } from './ui';
import { cn, roleLabel } from '@/lib/utils';
import { logoutAction } from '@/lib/actions';
import type { NavIcon, NavItem } from '@/lib/nav';

const sub: Record<string, string> = {
  non_member: 'Non-Member',
  member: 'ICpEP Member',
  officer: 'ICpEP Officer',
  faculty: 'Faculty Adviser',
  admin: 'Administrator',
};

const iconMap: Record<NavIcon, LucideIcon> = {
  home: Home,
  membership: UserPlus,
  events: Calendar,
  registrations: ClipboardList,
  profile: User,
  'member-content': BookOpen,
  masterlist: Users,
  activities: Activity,
  content: Newspaper,
  analytics: BarChart3,
  mail: Mail,
  officers: UserCheck,
  dashboard: LayoutDashboard,
  users: Users,
  roles: Shield,
  profiles: Contact,
  moderation: ShieldAlert,
  settings: Settings,
  audit: ScrollText,
};

interface SidebarProps {
  items: NavItem[];
  name: string;
  role: string;
  avatar?: string | null;
  position?: string | null;
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
}

export function Sidebar({
  items,
  name,
  role,
  avatar,
  position,
  expanded = false,
  onExpandedChange,
}: SidebarProps) {
  const path = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dragStartX = useRef<number | null>(null);
  const isDragging = useRef(false);

  const showFull = expanded || mobileOpen;
  const active = (h: string) =>
    path === h || (h !== '/app/home' && h !== '/app/admin' && path.startsWith(h + '/'));

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging.current || dragStartX.current === null) return;
      const deltaX = e.clientX - dragStartX.current;
      if (deltaX > 20) {
        onExpandedChange?.(true);
      } else if (deltaX < -20) {
        onExpandedChange?.(false);
      }
    };

    const onPointerUp = () => {
      isDragging.current = false;
      dragStartX.current = null;
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [onExpandedChange]);

  useEffect(() => {
    return () => {
      if (leaveTimer.current) clearTimeout(leaveTimer.current);
    };
  }, []);

  const handleMouseEnter = () => {
    if (leaveTimer.current) {
      clearTimeout(leaveTimer.current);
      leaveTimer.current = null;
    }
    onExpandedChange?.(true);
  };

  const handleMouseLeave = () => {
    if (isDragging.current) return;
    leaveTimer.current = setTimeout(() => {
      onExpandedChange?.(false);
    }, 100);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    isDragging.current = true;
    dragStartX.current = e.clientX;
  };

  return (
    <>
      <button
        aria-label="Open menu"
        onClick={() => setMobileOpen(true)}
        className="fixed left-3 top-3 z-30 flex h-10 w-10 items-center justify-center rounded-lg bg-charcoal text-white shadow-pop lg:hidden"
      >
        ☰
      </button>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onPointerDown={handlePointerDown}
        className={cn(
          'nav-grad fixed inset-y-0 left-0 z-50 flex w-[248px] flex-col overflow-hidden text-white transition-all duration-300 ease-in-out lg:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
          expanded ? 'lg:w-[248px] lg:shadow-pop' : 'lg:w-[72px]'
        )}
      >
        <div
          className={cn(
            'flex items-center pb-6 pt-5 transition-all duration-300',
            showFull ? 'gap-3 px-5' : 'justify-center px-2'
          )}
        >
          <Logo size={40} />
          <div
            className={cn(
              'overflow-hidden whitespace-nowrap leading-tight transition-all duration-300',
              showFull ? 'w-auto opacity-100' : 'w-0 opacity-0'
            )}
          >
            <p className="text-sm font-bold">ICpEP.SE</p>
            <p className="text-[11px] text-white/65">CIT-U Portal</p>
          </div>
          <button
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
            className="ml-auto text-white/70 lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto overflow-x-hidden px-3">
          {items.map((it) => {
            const Icon = iconMap[it.icon] ?? Home;
            const isActive = active(it.href);
            return (
              <Link
                key={it.href}
                href={it.href}
                title={!showFull ? it.label : undefined}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  'relative flex items-center rounded-lg py-2.5 text-[13px] font-medium transition-all duration-200',
                  showFull ? 'justify-between gap-3 px-3' : 'justify-center px-0',
                  isActive
                    ? 'bg-gradient-to-r from-brand to-brand-dark text-white shadow-md'
                    : 'text-white/75 hover:bg-white/10 hover:text-white'
                )}
              >
                <span className={cn('flex min-w-0 items-center', showFull ? 'gap-3' : 'justify-center')}>
                  <Icon size={18} className="shrink-0" />
                  <span
                    className={cn(
                      'truncate whitespace-nowrap transition-all duration-300',
                      showFull ? 'w-auto opacity-100' : 'w-0 overflow-hidden opacity-0'
                    )}
                  >
                    {it.label}
                  </span>
                </span>
                {!!it.badge && showFull && (
                  <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-charcoal">
                    {it.badge}
                  </span>
                )}
                {!!it.badge && !showFull && (
                  <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-brand ring-2 ring-charcoal" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-white/10 p-3">
          <Link
            href="/app/profile"
            title={!showFull ? name : undefined}
            onClick={() => setMobileOpen(false)}
            className={cn(
              'flex items-center rounded-lg bg-white/10 transition-all duration-200 hover:bg-white/15',
              showFull ? 'gap-3 p-2.5' : 'justify-center p-2'
            )}
          >
            <Avatar name={name} src={avatar} size={34} />
            <div
              className={cn(
                'min-w-0 overflow-hidden whitespace-nowrap leading-tight transition-all duration-300',
                showFull ? 'w-auto opacity-100' : 'w-0 opacity-0'
              )}
            >
              <p className="truncate text-[13px] font-semibold">{name}</p>
              <p className="truncate text-[11px] text-white/65">
                {position
                  ? `${roleLabel[role].replace('Faculty / Adviser', 'Faculty')} · ${position}`.replace(
                      /^ICpEP Officer · /,
                      'ICpEP Officer · '
                    )
                  : sub[role]}
              </p>
            </div>
          </Link>
          <form action={logoutAction}>
            <button
              title={!showFull ? 'Log out' : undefined}
              className={cn(
                'flex w-full items-center justify-center rounded-lg border border-white/20 py-2 text-[13px] font-medium text-white/85 transition-all duration-200 hover:bg-white/10',
                showFull ? 'gap-2 px-3' : 'px-0'
              )}
            >
              <LogOut size={15} className="shrink-0" />
              <span
                className={cn(
                  'whitespace-nowrap transition-all duration-300',
                  showFull ? 'w-auto opacity-100' : 'w-0 overflow-hidden opacity-0'
                )}
              >
                Log out
              </span>
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}

