import Link from 'next/link';
import { Search } from 'lucide-react';
import { requireRole } from '@/lib/session';
import { listContentStaff } from '@/lib/data';
import { PageHeader, UnderlineTabs } from '@/components/ui';
import { Pagination } from '@/components/PublicBits';
import { AutoSelect } from '@/components/AutoSelect';
import { deleteContent, setContentStatus } from '@/lib/actions';
import { cn, fmtDate } from '@/lib/utils';
export const metadata = { title: 'Content Management' };
const th = 'px-4 py-2.5 text-left text-xs font-semibold text-ink';
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export default async function Content({ searchParams }: { searchParams: { type?: string; status?: string; q?: string; page?: string } }) {
  await requireRole(['officer', 'faculty', 'admin']);
  const type = searchParams.type || 'all', status = searchParams.status || 'all', q = searchParams.q || '';
  const rows = await listContentStaff({ type, status, q });
  const per = 5, pages = Math.max(1, Math.ceil(rows.length / per)), page = Math.min(pages, Math.max(1, +(searchParams.page || 1)));
  const t = (k: string, l: string) => ({ key: k, label: l, href: `/app/content?type=${k}` });
  const act = (id: string, st: string, label: string, primary = false) => <form action={setContentStatus}><input type="hidden" name="id" value={id} /><button name="status" value={st} className={primary ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'}>{label}</button></form>;
  return (
    <>
      <PageHeader title="Content Management" sub="Create, edit, publish and archive events, news, posts and announcements." actions={<Link href="/app/content/new" className="btn-primary">+ Create New</Link>} />
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <UnderlineTabs current={type} items={[t('all', 'All'), t('events', 'Events'), t('news', 'News'), t('posts', 'Posts'), t('announcements', 'Announcements')]} />
        <form className="flex gap-3"><input type="hidden" name="type" value={type} />
          <div className="relative w-[260px]"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" /><input name="q" defaultValue={q} placeholder="Search content..." className="input w-full pl-9" /></div>
          <AutoSelect name="status" value={status} className="input w-[160px]" options={[['all', 'Status: All'], ['published', 'Status: Published'], ['draft', 'Status: Draft'], ['archived', 'Status: Archived']]} />
        </form>
      </div>
      <div className="overflow-x-auto rounded-xl border border-line bg-surface">
        <table className="w-full min-w-[760px] text-[13px]"><thead className="bg-tint"><tr><th className={th}>Title</th><th className={th}>Type</th><th className={th}>Visibility</th><th className={th}>Status</th><th className={th}>Updated</th><th className={th}>Actions</th></tr></thead>
          <tbody className="divide-y divide-line">{rows.slice((page - 1) * per, page * per).map((p) => (
            <tr key={p.id}><td className="px-4 py-3.5"><Link href={`/app/content/${p.id}/edit`} className="hover:underline">{p.title}</Link></td><td className="px-4 py-3.5">{cap(p.type)}</td><td className="px-4 py-3.5">{p.visibility === 'members' ? 'Members only' : p.visibility === 'registered' ? 'Registered users' : 'Public'}</td>
              <td className="px-4 py-3.5"><span className={cn('rounded-full px-2.5 py-0.5 text-[11px]', p.status === 'published' ? 'bg-brand text-white' : p.status === 'draft' ? 'bg-tint text-ink' : 'border border-line text-ink')}>{cap(p.status)}</span></td>
              <td className="px-4 py-3.5">{fmtDate(p.published_at || p.created_at, { month: 'short', day: '2-digit' })}</td>
              <td className="px-4 py-3.5"><div className="flex gap-2">
                {p.status === 'archived' ? act(p.id, 'draft', 'Restore') : <>
                  <Link href={`/app/content/${p.id}/edit`} className="btn-secondary btn-sm">Edit</Link>
                  {p.status === 'draft' ? act(p.id, 'published', 'Publish', true) : act(p.id, 'archived', 'Archive')}</>}
                <form action={deleteContent}>
                  <input type="hidden" name="id" value={p.id} />
                  <input type="hidden" name="back" value="/app/content" />
                  <button className="btn-secondary btn-sm border-red-500/30 text-red-500 hover:bg-red-500/10">Delete</button>
                </form>
              </div></td></tr>))}
            {!rows.length && <tr><td colSpan={6} className="px-4 py-10 text-center text-xs text-muted">Nothing to show yet.</td></tr>}</tbody></table>
      </div>
      <div className="flex justify-center"><Pagination page={page} pages={pages} base="/app/content" params={{ type: type === 'all' ? undefined : type, status: status === 'all' ? undefined : status, q }} /></div>
    </>
  );
}
