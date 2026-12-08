import Link from 'next/link';
import { Avatar } from '@/components/ui';
import { ImgPh, EventCard, Section, Wrap, typeName } from '@/components/PublicBits';
import { getOfficers, getSettings, listPosts } from '@/lib/data';
import { fmtDate } from '@/lib/utils';

export default async function Landing() {
  const [s, posts, officers] = await Promise.all([getSettings(), listPosts(null, { limit: 40 }), getOfficers()]);
  const events = posts.filter((p) => p.type === 'event').sort((a, b) => (a.event_date || '').localeCompare(b.event_date || '')).slice(0, 3);
  const news = posts.filter((p) => p.type !== 'event');
  const feat = news.find((p) => p.type === 'news') || news[0];
  const items = news.filter((p) => p.id !== feat?.id).slice(0, 4);
  const hrefOf = (p: { id: string }) => `/news/${p.id}`;
  return (
    <>
      {/* Hero */}
      <section className="hero-grad relative min-h-[448px] overflow-hidden text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="" aria-hidden className="pointer-events-none absolute -bottom-24 -right-16 h-[500px] w-[500px] max-w-none object-contain opacity-50 sm:-right-10 lg:right-8" />
        <Wrap className="relative py-14 lg:py-16">
          <div className="max-w-[780px]">
            <p className="text-[11px] font-medium uppercase tracking-wide text-white/85">Institute of Computer Engineers of the Philippines – Student Edition</p>
            <h1 className="mt-4 text-[38px] font-bold leading-[1.15] tracking-tight sm:text-[46px]">{s.landing.headline}</h1>
            <p className="mt-5 max-w-[680px] text-[15px] leading-relaxed text-white/90">{s.landing.subtitle}</p>
            <div className="mt-7 flex flex-wrap gap-3"><Link href="/register" className="btn-primary h-[47px] px-6 text-sm">Become a Member</Link><Link href="/events" className="btn h-[47px] bg-white px-6 text-sm text-ink hover:bg-white/90">View Events</Link></div>
          </div>
        </Wrap>
      </section>
      {/* Latest update bar */}
      <div className="bg-charcoal text-white"><Wrap className="flex items-center gap-4 py-3"><span className="shrink-0 rounded-full bg-brand-light/80 px-3 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">Latest update</span><p className="min-w-0 flex-1 truncate text-[13px]">{s.landing.announcement}</p><Link href="/news" className="shrink-0 text-xs font-medium">View all →</Link></Wrap></div>

      <Section title="Upcoming Events" link={['View all events →', '/events']}>
        <div className="grid gap-5 md:grid-cols-3">{events.map((e) => <EventCard key={e.id} e={e} href={`/events/${e.id}`} />)}</div>
      </Section>

      <Section title="News & Announcements" link={['View all →', '/news']} tint>
        <div className="grid gap-8 lg:grid-cols-2">
          {feat && <Link href={hrefOf(feat)} className="block"><ImgPh dark label="Featured story image" className="h-[230px] rounded-sm" /><span className="badge-outline mt-4">{typeName(feat.type)}</span><h3 className="mt-3 text-xl font-bold text-ink">{feat.title}</h3><p className="mt-2 text-[13px] text-muted">{feat.summary}</p></Link>}
          <ul className="divide-y divide-line">{items.map((p) => <li key={p.id}><Link href={hrefOf(p)} className="flex items-center gap-4 py-3.5 first:pt-0"><ImgPh label="Img" className="h-16 w-[88px] shrink-0 rounded-sm" /><span><span className="flex items-center gap-2"><span className="badge-outline">{typeName(p.type)}</span><span className="text-[11px] text-muted">{fmtDate(p.published_at || p.created_at, { month: 'short', day: '2-digit' })}</span></span><span className="mt-1.5 block text-sm font-semibold text-ink">{p.title}</span></span></Link></li>)}</ul>
        </div>
      </Section>

      <Section title="Meet the Officers" link={['All officers →', '/about#officers']}>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">{officers.filter((o: any) => o.role !== 'faculty').slice(0, 5).map((o: any) => <div key={o.id} className="card flex flex-col items-center px-3 py-5 text-center"><Avatar name={o.full_name} size={72} /><p className="mt-3 text-[13px] font-semibold text-ink">{o.full_name}</p><p className="text-[11px] text-muted">{o.officer_position}</p></div>)}</div>
      </Section>

      <section className="bg-surface2/70 dark:bg-surface2"><Wrap className="grid items-center gap-8 py-14 lg:grid-cols-[1fr_420px]">
        <div className="max-w-[876px]"><h2 className="text-2xl font-bold">About ICpEP.SE CIT-U</h2><p className="mt-3 text-sm leading-relaxed text-muted">Mission, vision and a short history of the organization. Register an account to apply as an official ICpEP member and unlock member-only events and content.</p><Link href="/register" className="btn-primary mt-5 h-[43px] px-6">Create an Account</Link></div>
        <ImgPh label="Organization photo" className="h-[220px] w-full" />
      </Wrap></section>
    </>
  );
}
