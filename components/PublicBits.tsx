import Link from 'next/link';
import { InlineRichText } from './RichText';
import { cn, fmtDate } from '@/lib/utils';
import type { Post } from '@/lib/types';

export const Wrap = ({ children, className }: { children: React.ReactNode; className?: string }) => <div className={cn('mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-16', className)}>{children}</div>;

export function PageBand({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <section className="bg-surface2/60 dark:bg-surface2"><Wrap className="py-9"><h1 className="text-[34px] font-bold leading-tight tracking-tight text-ink sm:text-[38px]">{title}</h1>{sub && <p className="mt-3 text-sm text-muted">{sub}</p>}{children}</Wrap></section>
  );
}

export function ImgPh({ label, className, dark }: { label: string; className?: string; dark?: boolean }) {
  return <div className={cn('flex items-center justify-center text-xs', dark ? 'post-grad text-white/80' : 'img-grad text-muted', className)}>{label}</div>;
}

export const typeName = (t: string) => ({ event: 'Event', news: 'News', announcement: 'Announcement', post: 'Update' } as Record<string, string>)[t] || t;

export function Section({ title, link, children, tint }: { title: string; link?: [string, string]; children: React.ReactNode; tint?: boolean }) {
  return (
    <section className={tint ? 'bg-surface2/60 dark:bg-surface2' : 'bg-surface'}>
      <Wrap className="py-10">
        <div className="mb-5 flex items-end justify-between"><h2 className="text-2xl font-bold tracking-tight text-ink">{title}</h2>{link && <Link href={link[1]} className="text-[13px] font-medium text-ink hover:text-brand-dark">{link[0]}</Link>}</div>
        {children}
      </Wrap>
    </section>
  );
}

export function EventCard({ e, href }: { e: Post; href: string }) {
  return (
    <div className="card overflow-hidden">
      {e.cover_url ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={e.cover_url} alt="" className="h-auto max-h-[360px] w-full bg-surface2 object-contain" /> : <ImgPh label="Event image" className="h-[150px]" />}
      <div className="space-y-2 p-4">
        <div className="flex flex-wrap gap-1.5"><span className="badge">{fmtDate(e.event_date, { month: 'short', day: '2-digit' })} · {e.start_time}</span>{e.visibility === 'members' && <span className="badge-brand">Members only</span>}</div>
        <h3 className="text-[15px] font-semibold text-ink">{e.title}</h3>
        <p className="text-xs text-muted">{e.venue} · Capacity {e.capacity ?? '—'}</p>
        <Link href={href} className="btn-secondary btn-sm mt-1">View Details</Link>
      </div>
    </div>
  );
}

export function NewsRow({ p, href }: { p: Post; href: string }) {
  return (
    <Link href={href} className="card flex items-center gap-5 p-3.5 transition hover:bg-surface2">
      {p.cover_url ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={p.cover_url} alt="" className="h-[90px] w-[145px] shrink-0 rounded bg-surface2 object-contain" /> : <ImgPh label="Img" className="h-[90px] w-[145px] shrink-0 rounded" />}
      <div className="min-w-0"><div className="flex items-center gap-2"><span className="badge-outline">{typeName(p.type)}</span><span className="text-xs text-muted">{fmtDate(p.published_at || p.created_at)}</span></div><h3 className="mt-1.5 text-[17px] font-semibold text-ink">{p.title}</h3><p className="mt-1 line-clamp-2 text-[13px] text-muted"><InlineRichText text={p.summary} /></p></div>
    </Link>
  );
}

export function Pagination({ page, pages, base, params = {} }: { page: number; pages: number; base: string; params?: Record<string, string | undefined> }) {
  if (pages <= 1) return null;
  const href = (n: number) => { const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v) as [string, string][]); q.set('page', String(n)); return `${base}?${q}`; };
  const b = 'inline-flex h-8 min-w-8 shrink-0 items-center justify-center whitespace-nowrap rounded-lg border px-2.5 text-xs';
  const off = 'border-line bg-surface text-ink hover:bg-surface2', on = 'border-transparent bg-brand text-white';

  const items: (number | '...')[] = [];
  if (pages <= 7) {
    for (let i = 1; i <= pages; i++) items.push(i);
  } else {
    const left = Math.max(2, Math.min(page - 1, pages - 3));
    const right = Math.min(pages - 1, Math.max(page + 1, 4));
    items.push(1);
    if (left > 2) items.push('...');
    for (let i = left; i <= right; i++) items.push(i);
    if (right < pages - 1) items.push('...');
    items.push(pages);
  }

  return (
    <nav aria-label="Pagination" className="mt-6 flex max-w-full flex-wrap items-center justify-center gap-1.5 sm:gap-2">
      {page > 1 ? <Link href={href(page - 1)} className={cn(b, off)}>‹ Prev</Link> : <span className={cn(b, off, 'opacity-50')}>‹ Prev</span>}
      {items.map((n, idx) =>
        n === '...' ? (
          <span key={`e-${idx}`} className="px-1 text-xs text-muted">…</span>
        ) : (
          <Link key={n} href={href(n)} className={cn(b, n === page ? on : off)}>{n}</Link>
        )
      )}
      {page < pages ? <Link href={href(page + 1)} className={cn(b, off)}>Next ›</Link> : <span className={cn(b, off, 'opacity-50')}>Next ›</span>}
    </nav>
  );
}
