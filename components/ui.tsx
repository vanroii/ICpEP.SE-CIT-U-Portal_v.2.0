import Link from 'next/link';
import type { ReactNode } from 'react';
import { cn, initials } from '@/lib/utils';

export function Logo({ size = 36, className }: { size?: number; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/logo.png" alt="ICpEP.SE CIT-U" width={size} height={size} className={cn('shrink-0 object-contain', className)} />;
}

export function Avatar({ name, src, size = 36, dot, className }: { name?: string | null; src?: string | null; size?: number; dot?: boolean; className?: string }) {
  return (
    <span className={cn('relative inline-flex shrink-0', className)} style={{ width: size, height: size }}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="h-full w-full rounded-full object-cover" />
      ) : (
        <span className="brand-grad flex h-full w-full items-center justify-center rounded-full font-semibold text-white" style={{ fontSize: size * 0.38 }}>{initials(name)}</span>
      )}
      {dot && <span className="absolute bottom-0 right-0 h-[26%] w-[26%] min-h-2.5 min-w-2.5 rounded-full border-2 border-surface bg-emerald-500" />}
    </span>
  );
}

export function PageHeader({ title, sub, actions, back, crumb, backBtn }: { title: string; sub?: string; actions?: ReactNode; back?: { href: string; label: string }; crumb?: string; backBtn?: { href: string; label: string } }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        {back && <Link href={back.href} className="mb-1 inline-block text-xs font-medium text-brand-dark hover:underline dark:text-brand-light">← {back.label}</Link>}
        <h1 className="text-[26px] font-bold tracking-tight text-ink">{title}</h1>
        {sub && <p className="mt-1 text-xs text-muted">{sub}</p>}{crumb && <p className="mt-1 text-xs text-muted">{crumb}</p>}
      </div>
      {(actions || backBtn) && <div className="flex flex-wrap items-center gap-2">{actions}{backBtn && <Link href={backBtn.href} className="btn-secondary">‹ {backBtn.label}</Link>}</div>}
    </div>
  );
}

export function Hero({ title, sub, children, big }: { title: string; sub?: string; children?: ReactNode; big?: boolean }) {
  return (
    <section className={cn('hero-grad relative overflow-hidden rounded-2xl text-white', big ? 'px-8 py-14 sm:px-12' : 'px-7 py-8')}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo.png" alt="" aria-hidden className={cn('pointer-events-none absolute -bottom-10 -right-6 object-contain opacity-50', big ? 'h-[340px] w-[340px]' : 'h-[220px] w-[220px]')} />
      <div className="relative max-w-2xl">
        <h1 className={cn('font-bold leading-tight tracking-tight', big ? 'text-3xl sm:text-4xl' : 'text-2xl')}>{title}</h1>
        {sub && <p className="mt-3 text-sm leading-relaxed text-white/85">{sub}</p>}
        {children && <div className="mt-5 flex flex-wrap gap-3">{children}</div>}
      </div>
    </section>
  );
}

export function Empty({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="card-flat flex flex-col items-center gap-1 px-6 py-12 text-center">
      <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-tint text-lg text-brand-dark dark:text-brand-light">∅</div>
      <p className="text-sm font-semibold text-ink">{title}</p>
      {sub && <p className="max-w-sm text-xs text-muted">{sub}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export function Stat({ label, value, sub }: { label: string; value: ReactNode; sub?: string }) {
  return (
    <div className="card p-4">
      <p className="text-xs font-medium text-muted">{label}</p>
      <p className="mt-1 text-2xl font-bold text-ink">{value}</p>
      {sub && <p className="mt-0.5 text-[11px] text-faint">{sub}</p>}
    </div>
  );
}

export function Tabs({ items, current }: { items: { label: string; href: string; key: string; count?: number }[]; current: string }) {
  return (
    <div className="mb-4 flex flex-wrap gap-2">
      {items.map((t) => (
        <Link key={t.key} href={t.href} className={cn('chip', current === t.key && 'chip-active')}>
          {t.label}{t.count !== undefined && <span className="ml-1.5 opacity-80">{t.count}</span>}
        </Link>
      ))}
    </div>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
      {hint && <p className="mt-1 text-[11px] text-faint">{hint}</p>}
    </div>
  );
}

export function Table({ head, children, empty }: { head: string[]; children: ReactNode; empty?: boolean }) {
  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[640px] border-collapse">
        <thead className="border-b border-line bg-surface2"><tr>{head.map((h) => <th key={h} className="th">{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-line">{children}</tbody>
      </table>
      {empty && <p className="px-4 py-10 text-center text-xs text-muted">Nothing to show yet.</p>}
    </div>
  );
}

export function Pill({ children, tone = 'default' }: { children: ReactNode; tone?: 'default' | 'ok' | 'warn' | 'bad' | 'brand' }) {
  const t = { default: 'bg-tint text-ink', ok: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300', warn: 'bg-amber-500/15 text-amber-700 dark:text-amber-300', bad: 'bg-red-500/15 text-red-600 dark:text-red-300', brand: 'bg-brand/15 text-brand-dark dark:text-brand-light' }[tone];
  return <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium', t)}>{children}</span>;
}

export function SearchForm({ action, q, placeholder = 'Search…', extra }: { action: string; q?: string; placeholder?: string; extra?: ReactNode }) {
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      {extra}
      <input name="q" defaultValue={q} placeholder={placeholder} className="input w-full max-w-xs" />
      <button className="btn-secondary">Search</button>
    </form>
  );
}

export function UnderlineTabs({ items, current }: { items: { label: string; href: string; key: string }[]; current: string }) {
  return (
    <div className="flex gap-1 border-b border-line">
      {items.map((t) => (
        <Link key={t.key} href={t.href} className={cn('-mb-px border-b-2 px-4 py-2.5 text-sm', current === t.key ? 'border-brand font-semibold text-ink' : 'border-transparent text-muted hover:text-ink')}>{t.label}</Link>
      ))}
    </div>
  );
}
