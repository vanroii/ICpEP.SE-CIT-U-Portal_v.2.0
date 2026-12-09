import Link from 'next/link';
import { Search } from 'lucide-react';
import { requireRole } from '@/lib/session';
import { moderationItems } from '@/lib/data';
import { deleteComment, deleteContent, hideComment, setContentStatus } from '@/lib/actions';
import { PageHeader, UnderlineTabs } from '@/components/ui';
import { Pagination } from '@/components/PublicBits';
export const metadata = { title: 'Content Moderation' };
type Row = { key: string; title: string; type: string; author: string; status: 'Published' | 'Flagged' | 'Hidden' | 'Draft'; kind: 'post' | 'comment'; id: string };
export default async function Moderation({ searchParams }: { searchParams: { tab?: string; q?: string; page?: string } }) {
  await requireRole(['admin']);
  const tab = searchParams.tab || 'all', q = (searchParams.q || '').toLowerCase();
  const { posts, comments } = await moderationItems(tab === 'flagged' ? 'flagged' : tab === 'comments' ? 'comments' : 'all');
  let rows: Row[] = [
    ...posts.map((p): Row => ({ key: 'p' + p.id, id: p.id, kind: 'post', title: p.title, type: p.type === 'event' ? 'Event' : p.type === 'announcement' ? 'Announcement' : 'Post', author: p.author?.name || '—', status: p.status === 'archived' ? 'Hidden' : p.flagged ? 'Flagged' : p.status === 'published' ? 'Published' : 'Draft' })),
    ...comments.map((c): Row => ({ key: 'c' + c.id, id: c.id, kind: 'comment', title: `Comment: “${c.body.length > 28 ? c.body.slice(0, 28) + '…' : c.body}”`, type: 'Comment', author: c.author, status: c.hidden ? 'Hidden' : c.flagged ? 'Flagged' : 'Published' })),
  ];
  if (tab === 'flagged') rows = rows.filter((r) => r.status === 'Flagged');
  if (tab === 'events') rows = rows.filter((r) => r.type === 'Event');
  if (tab === 'posts') rows = rows.filter((r) => r.type === 'Post');
  if (tab === 'announcements') rows = rows.filter((r) => r.type === 'Announcement');
  if (tab === 'comments') rows = rows.filter((r) => r.kind === 'comment');
  if (q) rows = rows.filter((r) => (r.title + r.author).toLowerCase().includes(q));
  const per = 4, pages = Math.max(1, Math.ceil(rows.length / per)), cur = Math.min(+(searchParams.page || 1), pages);
  const slice = rows.slice((cur - 1) * per, cur * per);
  const t = (k: string, l: string) => ({ key: k, label: l, href: `/app/admin/moderation?tab=${k}` });
  const th = 'px-4 py-3 text-left text-xs font-semibold text-ink';
  const back = `/app/admin/moderation?tab=${tab}`;
  const Btn = ({ r, act }: { r: Row; act: 'Hide' | 'Restore' | 'Remove' }) => {
    if (r.kind === 'comment') {
      if (act === 'Remove') return <form action={deleteComment}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="back" value={back} /><button className="btn-secondary btn-sm">Remove</button></form>;
      return <form action={hideComment}><input type="hidden" name="id" value={r.id} /><button name="hide" value={act === 'Hide' ? '1' : '0'} className="btn-secondary btn-sm">{act}</button></form>;
    }
    if (act === 'Remove') return <form action={deleteContent}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="back" value={back} /><button className="btn-secondary btn-sm">Remove</button></form>;
    return <form action={setContentStatus}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="back" value={back} /><button name="status" value={act === 'Hide' ? 'archived' : 'published'} className="btn-secondary btn-sm">{act}</button></form>;
  };
  return (
    <>
      <PageHeader title="Content Moderation" sub="Review, edit, hide or remove events, posts, announcements and comments." />
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <UnderlineTabs current={tab} items={[t('all', 'All content'), t('events', 'Events'), t('posts', 'Posts'), t('announcements', 'Announcements'), t('comments', 'Comments'), t('flagged', 'Flagged')]} />
        <form className="relative w-full max-w-[260px]"><input type="hidden" name="tab" value={tab} /><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" /><input name="q" defaultValue={searchParams.q} placeholder="Search content..." className="input w-full pl-9" /></form>
      </div>
      <div className="card overflow-x-auto"><table className="w-full min-w-[720px] text-[13px]"><thead className="bg-tint"><tr><th className={th}>Content</th><th className={th}>Type</th><th className={th}>Author</th><th className={th}>Status</th><th className={th}>Actions</th></tr></thead>
        <tbody className="divide-y divide-line">{slice.map((r) => (
          <tr key={r.key}><td className="px-4 py-3.5">{r.title}</td><td className="px-4 py-3.5">{r.type}</td><td className="px-4 py-3.5">{r.author}</td>
            <td className="px-4 py-3.5">{r.status === 'Published' ? <span className="badge-brand">Published</span> : r.status === 'Hidden' ? <span className="badge">Hidden</span> : <span className="badge-outline">{r.status}</span>}</td>
            <td className="px-4 py-3"><div className="flex gap-2">
              {r.status === 'Hidden' ? <><Btn r={r} act="Restore" /><Btn r={r} act="Remove" /></> : r.kind === 'comment' || r.status === 'Flagged' ? <><Btn r={r} act="Hide" /><Btn r={r} act="Remove" /></> : <><Link href={`/app/content/${r.id}/edit`} className="btn-secondary btn-sm">Edit</Link><Btn r={r} act="Hide" /></>}</div></td></tr>))}
          {!slice.length && <tr><td colSpan={5} className="px-4 py-10 text-center text-xs text-muted">Nothing to moderate.</td></tr>}</tbody></table></div>
      <div className="flex justify-center"><Pagination page={cur} pages={pages} base="/app/admin/moderation" params={{ tab, q: searchParams.q }} /></div>
    </>
  );
}
