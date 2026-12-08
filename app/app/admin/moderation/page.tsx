import Link from 'next/link';
import { requireRole } from '@/lib/session';
import { moderationItems } from '@/lib/data';
import { deleteContent, flagContent, hideComment, setContentStatus } from '@/lib/actions';
import { PageHeader, Pill, Table, Tabs } from '@/components/ui';
export const metadata = { title: 'Content Moderation' };
export default async function Moderation({ searchParams }: { searchParams: { tab?: string } }) {
  await requireRole(['admin']);
  const tab = searchParams.tab || 'all';
  const { posts, comments } = await moderationItems(tab);
  const t = (k: string, l: string) => ({ key: k, label: l, href: `/app/admin/moderation?tab=${k}` });
  return (
    <>
      <PageHeader title="Content moderation" sub="Review, flag, hide or remove posts and comments." />
      <Tabs current={tab} items={[t('all', 'All'), t('flagged', 'Flagged'), t('events', 'Events'), t('news', 'News'), t('comments', 'Comments')]} />
      {tab !== 'comments' && (
        <Table head={['Content', 'Type', 'Status', '']} empty={!posts.length}>{posts.map((p) => (
          <tr key={p.id}><td className="td"><Link href={`/app/content/${p.id}/edit`} className="font-medium hover:text-brand-dark">{p.title}</Link>{p.flagged && <span className="ml-2"><Pill tone="bad">Flagged</Pill></span>}</td><td className="td capitalize text-muted">{p.type}</td><td className="td"><Pill tone={p.status === 'published' ? 'ok' : 'warn'}>{p.status}</Pill></td>
            <td className="td"><div className="flex justify-end gap-1.5">
              <form action={flagContent}><input type="hidden" name="id" value={p.id} /><button name="flag" value={p.flagged ? '0' : '1'} className="btn-secondary btn-sm">{p.flagged ? 'Unflag' : 'Flag'}</button></form>
              <form action={setContentStatus}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="back" value="/app/admin/moderation" /><button name="status" value="archived" className="btn-secondary btn-sm">Unpublish</button></form>
              <form action={deleteContent}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="back" value="/app/admin/moderation" /><button className="btn-danger btn-sm">Delete</button></form></div></td></tr>))}</Table>
      )}
      {(tab === 'comments' || tab === 'all') && comments.length > 0 && (
        <div className={tab === 'all' ? 'mt-8' : ''}>{tab === 'all' && <h2 className="mb-3 text-sm font-semibold">Recent comments</h2>}
          <Table head={['Comment', 'Author', 'On post', '']}>{comments.map((c) => <tr key={c.id}><td className="td max-w-xs"><span className={c.hidden ? 'text-faint line-through' : ''}>{c.body}</span></td><td className="td text-muted">{c.author}</td><td className="td text-muted">{c.post_title}</td><td className="td text-right"><form action={hideComment}><input type="hidden" name="id" value={c.id} /><button name="hide" value={c.hidden ? '0' : '1'} className="btn-secondary btn-sm">{c.hidden ? 'Show' : 'Hide'}</button></form></td></tr>)}</Table></div>
      )}
    </>
  );
}
