import Link from 'next/link';
import { Avatar } from '@/components/ui';
import { ImgPh, EventCard, Section, Wrap, typeName } from '@/components/PublicBits';
import { InlineRichText } from '@/components/RichText';
import { getSettings, listPosts } from '@/lib/data';
import { fmtDate, isPastEvent } from '@/lib/utils';

export const dynamic = 'force-dynamic';

const HOME_OFFICERS = [
  { full_name: 'Kent Mark L. Fuentes', officer_position: 'President' },
  { full_name: 'Farah Mae D. Tausa', officer_position: 'Vice-President Internal' },
  { full_name: 'Kenji Kurei F. Boro', officer_position: 'Vice-President External' },
  { full_name: 'EJ Kate C. Alcover', officer_position: 'Executive Secretary' },
  { full_name: 'Maria Faith D. Antigua', officer_position: 'Treasurer' },
  { full_name: 'Rose Feth F. Catadman', officer_position: 'Auditor' },
  { full_name: 'Changjhune L. Jongko', officer_position: 'Public Relations Officer' },
  { full_name: 'Riian Ray C. Villarias', officer_position: 'Public Information Officer' },
];

export default async function Landing() {
  const [s, posts] = await Promise.all([getSettings(), listPosts(null, { limit: 40 })]);
  const allEvents = posts.filter((p) => p.type === 'event');
  const upcomingEvents = allEvents.filter((e) => !isPastEvent(e)).sort((a, b) => (a.event_date || '').localeCompare(b.event_date || '')).slice(0, 2);
  const pastEvents = allEvents.filter((e) => isPastEvent(e)).sort((a, b) => (b.event_date || '').localeCompare(a.event_date || '')).slice(0, 2);
  const news = posts.filter((p) => p.type !== 'event');
  const feat = news.find((p) => p.type === 'news') || news[0];
  const items = news.filter((p) => p.id !== feat?.id).slice(0, 4);
  const hrefOf = (p: { id: string }) => `/news/${p.id}`;
  return (
    <>
      {/* Hero occupying the initial viewport */}
      <div className="flex min-h-[calc(100svh-106px)] flex-col md:min-h-[calc(100svh-73px)]">
        <section className="hero-grad relative flex flex-1 items-center overflow-hidden text-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.png"
            alt=""
            aria-hidden
            className="hero-logo-spin pointer-events-none absolute -bottom-24 -right-16 h-[440px] w-[440px] max-w-none object-contain opacity-50 sm:-right-10 sm:h-[520px] lg:-bottom-[128px] lg:-right-[128px] lg:top-auto lg:h-[700px] lg:w-[700px]"
          />
          <Wrap className="relative w-full py-14 lg:py-20">
            <div className="max-w-[780px]">
              <p className="text-[11px] font-medium uppercase tracking-wide text-white/85">Institute of Computer Engineers of the Philippines – Student Edition</p>
              <h1 className="mt-4 text-[38px] font-bold leading-[1.15] tracking-tight sm:text-[46px]">{s.landing.headline}</h1>
              <p className="mt-5 max-w-[680px] text-[15px] leading-relaxed text-white/90">{s.landing.subtitle}</p>
              <div className="mt-7 flex flex-wrap gap-3"><Link href="/register" className="btn-primary h-[47px] px-6 text-sm">Become a Member</Link></div>
            </div>
          </Wrap>
        </section>
      </div>

      <section className="bg-surface">
        <Wrap className="py-10">
          <div className="grid gap-8 lg:grid-cols-2">
            <div>
              <div className="mb-5 flex items-end justify-between">
                <h2 className="text-2xl font-bold tracking-tight text-ink">Upcoming Events</h2>
                <Link href="/events" className="text-[13px] font-medium text-ink hover:text-brand-dark">View all events →</Link>
              </div>
              {upcomingEvents.length ? (
                <div className="grid gap-5 sm:grid-cols-2">{upcomingEvents.map((e) => <EventCard key={e.id} e={e} href={`/events/${e.id}`} />)}</div>
              ) : (
                <div className="card p-6 text-center text-sm text-muted">No upcoming events at the moment.</div>
              )}
            </div>
            <div>
              <div className="mb-5 flex items-end justify-between">
                <h2 className="text-2xl font-bold tracking-tight text-ink">Past Events</h2>
                <Link href="/events?show=past" className="text-[13px] font-medium text-ink hover:text-brand-dark">View past events →</Link>
              </div>
              {pastEvents.length ? (
                <div className="grid gap-5 sm:grid-cols-2">{pastEvents.map((e) => <EventCard key={e.id} e={e} href={`/events/${e.id}`} />)}</div>
              ) : (
                <div className="card p-6 text-center text-sm text-muted">No past events yet.</div>
              )}
            </div>
          </div>
        </Wrap>
      </section>

      <Section title="News & Announcements" link={['View all →', '/news']} tint>
        <div className="grid gap-8 lg:grid-cols-2">
          {feat && <Link href={hrefOf(feat)} className="card block overflow-hidden transition hover:bg-surface2/60">{feat.cover_url ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={feat.cover_url} alt="" className="h-auto max-h-[420px] w-full bg-surface2 object-contain" /> : <ImgPh dark label="Featured story image" className="h-[230px]" />}<div className="p-4"><span className="badge-outline">{typeName(feat.type)}</span><h3 className="mt-3 text-xl font-bold text-ink">{feat.title}</h3><p className="mt-2 text-[13px] text-muted"><InlineRichText text={feat.summary} /></p></div></Link>}
          <ul className="card self-start divide-y divide-line overflow-hidden">{items.map((p) => <li key={p.id}><Link href={hrefOf(p)} className="flex items-center gap-4 p-4 transition hover:bg-surface2">{p.cover_url ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={p.cover_url} alt="" className="h-16 w-[88px] shrink-0 rounded bg-surface2 object-contain" /> : <ImgPh label="Img" className="h-16 w-[88px] shrink-0 rounded-sm" />}<span><span className="flex items-center gap-2"><span className="badge-outline">{typeName(p.type)}</span><span className="text-[11px] text-muted">{fmtDate(p.published_at || p.created_at, { month: 'short', day: '2-digit' })}</span></span><span className="mt-1.5 block text-sm font-semibold text-ink">{p.title}</span></span></Link></li>)}</ul>
        </div>
      </Section>

      <Section title="Meet the Officers" link={['All officers →', '/about#officers']}>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {HOME_OFFICERS.map((officer) => (
            <div key={officer.full_name} className="card flex flex-col items-center px-3 py-5 text-center">
              <Avatar name={officer.full_name} size={72} />
              <p className="mt-3 text-[13px] font-semibold text-ink">{officer.full_name}</p>
              <p className="text-[11px] text-muted">{officer.officer_position}</p>
            </div>
          ))}
        </div>
      </Section>

      <section className="bg-surface2/70 dark:bg-surface2"><Wrap className="grid items-center gap-8 py-14 lg:grid-cols-[1fr_420px]">
        <div className="max-w-[876px]"><h2 className="text-2xl font-bold">About ICpEP.SE CIT-U</h2><p className="mt-3 text-sm leading-relaxed text-muted">Mission, vision and a short history of the organization. Register an account to apply as an official ICpEP member and unlock member-only events and content.</p><Link href="/register" className="btn-primary mt-5 h-[43px] px-6">Create an Account</Link></div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/organization-photo.png"
          alt="ICpEP.SE CIT-U chapter members"
          width={1365}
          height={768}
          className="h-auto w-full rounded-md"
        />
      </Wrap></section>
    </>
  );
}
