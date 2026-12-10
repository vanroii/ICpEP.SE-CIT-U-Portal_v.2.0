import Link from 'next/link';
import { Search } from 'lucide-react';
import { requireRole } from '@/lib/session';
import { listPosts } from '@/lib/data';
import { PageHeader, UnderlineTabs, Empty } from '@/components/ui';
import { InlineRichText } from '@/components/RichText';
import { Pagination } from '@/components/PublicBits';
import { fmtDate } from '@/lib/utils';
export const metadata = { title: 'Member Content' };
const KIND: Record<string, string> = { event: 'Event', post: 'Post', news: 'Resource', announcement: 'Resource' };
export default async function MemberContent({ searchParams }: { searchParams: { tab?: string; q?: string; page?: string } }) {
  const me = await requireRole(['member', 'officer', 'faculty', 'admin']);
  const tab = searchParams.tab || 'all';
  const all = await listPosts(me, { members: true, q: searchParams.q });
  const rows = all.filter((p) => tab === 'all' || (tab === 'events' && p.type === 'event') || (tab === 'posts' && p.type === 'post') || (tab === 'resources' && (p.type === 'news' || p.type === 'announcement')));
  const per = 4, pages = Math.max(1, Math.ceil(rows.length / per)), page = Math.min(pages, Math.max(1, +(searchParams.page || 1)));
  const slice = rows.slice((page - 1) * per, page * per);
  const q = searchParams.q ? `&q=${encodeURIComponent(searchParams.q)}` : '';
  return (
    <>
      <PageHeader title="Member-Only Content" sub="Events, posts and resources visible only to approved ICpEP members." />
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <UnderlineTabs current={tab} items={[['all', 'All'], ['events', 'Events'], ['posts', 'Posts'], ['resources', 'Resources']].map(([k, l]) => ({ key: k, label: l, href: `/app/member-content?tab=${k}${q}` }))} />
        <form className="relative w-full max-w-[300px]"><input type="hidden" name="tab" value={tab} /><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" /><input name="q" defaultValue={searchParams.q} placeholder="Search member content…" className="input w-full pl-9" /></form>
      </div>
      <div className="space-y-4">
        {slice.map((p) => (
          <div key={p.id} className="card flex items-center gap-4 p-3.5">
            <div className="img-grad flex h-16 w-[100px] shrink-0 items-center justify-center overflow-hidden text-xs text-muted">
              {p.cover_url ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={p.cover_url} alt="" className="h-full w-full object-cover" /> : 'Thumb'}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap gap-2"><span className="rounded-full bg-tint px-2.5 py-0.5 text-[11px] font-medium text-ink">{KIND[p.type]}</span><span className="rounded-full bg-brand px-2.5 py-0.5 text-[11px] font-medium text-white">Members only</span></div>
              <p className="mt-1 truncate text-[15px] font-semibold text-ink">{p.title}</p>
              <p className="truncate text-xs text-muted"><InlineRichText text={p.summary} />{/Posted/.test(p.summary) ? '' : ` · Posted ${fmtDate(p.created_at, { month: 'short', day: '2-digit' })}`}</p>
            </div>
            <Link href={p.type === 'event' ? `/app/events/${p.id}` : `/app/posts/${p.id}`} className="btn-secondary shrink-0">Open</Link>
          </div>
        ))}
        {!slice.length && <Empty title="No member-only content yet" />}
      </div>
      <div className="flex justify-center"><Pagination page={page} pages={pages} base="/app/member-content" params={{ tab: tab === 'all' ? undefined : tab, q: searchParams.q }} /></div>
    </>
  );
}
