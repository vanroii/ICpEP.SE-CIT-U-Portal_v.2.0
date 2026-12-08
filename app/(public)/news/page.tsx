import Link from 'next/link';
import { Search } from 'lucide-react';
import { Empty } from '@/components/ui';
import { NewsRow, PageBand, Pagination, Wrap } from '@/components/PublicBits';
import { listPosts } from '@/lib/data';
import { cn } from '@/lib/utils';
export const metadata = { title: 'News & Announcements' };
const PER = 5;
export default async function News({ searchParams }: { searchParams: { q?: string; page?: string; type?: string } }) {
  const type = searchParams.type || 'all', page = Math.max(1, Number(searchParams.page) || 1);
  const all = (await listPosts(null, { q: searchParams.q })).filter((p) => p.type !== 'event' && (type === 'all' || p.type === type));
  const pages = Math.max(1, Math.ceil(all.length / PER));
  const rows = all.slice((page - 1) * PER, page * PER);
  const tabs = [['all', 'All'], ['news', 'News'], ['announcement', 'Announcements'], ['post', 'Updates']];
  return (
    <>
      <PageBand title="News & Announcements" sub="Latest updates from ICpEP.SE CIT-U. Public items are visible without logging in." />
      <Wrap className="py-6">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div className="flex gap-5 border-b border-line">{tabs.map(([k, l]) => <Link key={k} href={`/news?type=${k}`} className={cn('-mb-px border-b-2 pb-2 text-[13px]', type === k ? 'border-brand font-semibold text-ink' : 'border-transparent text-muted')}>{l}</Link>)}</div>
          <form className="relative w-full max-w-[270px]"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" /><input name="q" defaultValue={searchParams.q} placeholder="Search news…" className="input pl-9" /><input type="hidden" name="type" value={type} /></form>
        </div>
        <div className="space-y-4">{rows.map((p) => <NewsRow key={p.id} p={p} href={`/news/${p.id}`} />)}{!rows.length && <Empty title="Nothing found" />}</div>
        <Pagination page={page} pages={pages} base="/news" params={{ q: searchParams.q, type: type === 'all' ? undefined : type }} />
      </Wrap>
    </>
  );
}
