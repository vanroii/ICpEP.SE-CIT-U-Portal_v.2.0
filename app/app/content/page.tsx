import Link from 'next/link';
import { requireRole } from '@/lib/session';
import { listContentStaff } from '@/lib/data';
import { PageHeader, Pill, SearchForm, Table, Tabs } from '@/components/ui';
import { deleteContent, setContentStatus } from '@/lib/actions';
import { fmtDate } from '@/lib/utils';
export const metadata = { title: 'Content Management' };
export default async function Content({ searchParams }: { searchParams: { type?: string; status?: string; q?: string } }) {
  await requireRole(['officer', 'faculty', 'admin']);
  const type = searchParams.type || 'all', status = searchParams.status || 'all';
  const rows = await listContentStaff({ type, status, q: searchParams.q });
  const t = (k: string, l: string) => ({ key: k, label: l, href: `/app/content?type=${k}` });
  return (
    <>
      <PageHeader title="Content Management" sub="Create, edit, publish and archive events, news, announcements and posts." actions={<Link href="/app/content/new" className="btn-primary">+ New content</Link>} />
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3"><Tabs current={type} items={[t('all', 'All'), t('events', 'Events'), t('news', 'News'), t('announcements', 'Announcements'), t('posts', 'Posts')]} /><SearchForm action="/app/content" q={searchParams.q} placeholder="Search content…" /></div>
      <Table head={['Title', 'Type', 'Visibility', 'Status', 'Date', '']} empty={!rows.length}>
        {rows.map((p) => (
          <tr key={p.id}><td className="td"><Link href={`/app/content/${p.id}/edit`} className="font-medium hover:text-brand-dark">{p.title}</Link></td><td className="td capitalize text-muted">{p.type}</td><td className="td capitalize text-muted">{p.visibility}</td>
            <td className="td"><Pill tone={p.status === 'published' ? 'ok' : p.status === 'draft' ? 'warn' : 'default'}>{p.status}</Pill></td><td className="td text-muted">{fmtDate(p.published_at || p.created_at)}</td>
            <td className="td"><div className="flex justify-end gap-1.5">
              <Link href={`/app/content/${p.id}/edit`} className="btn-secondary btn-sm">Edit</Link>
              <form action={setContentStatus}><input type="hidden" name="id" value={p.id} /><button name="status" value={p.status === 'published' ? 'archived' : 'published'} className="btn-secondary btn-sm">{p.status === 'published' ? 'Archive' : 'Publish'}</button></form>
              <form action={deleteContent}><input type="hidden" name="id" value={p.id} /><button className="btn-danger btn-sm">Delete</button></form></div></td></tr>
        ))}
      </Table>
    </>
  );
}
