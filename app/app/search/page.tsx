import Link from 'next/link';
import { requireProfile } from '@/lib/session';
import { listPosts, searchUsers } from '@/lib/data';
import { PageHeader, Empty, Avatar } from '@/components/ui';
import { PostCard } from '@/components/PostCard';
export const metadata = { title: 'Search' };
export default async function Search({ searchParams }: { searchParams: { q?: string } }) {
  const me = await requireProfile(); const q = searchParams.q || '';
  const [posts, people] = await Promise.all([listPosts(me, { q }), searchUsers(q, me.id)]);
  return (
    <>
      <PageHeader title={q ? `Results for “${q}”` : 'Search'} sub={`${posts.length} posts · ${people.length} people`} />
      {people.length > 0 && <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{people.map((u) => <Link key={u.id} href={`/app/users/${u.id}`} className="card flex items-center gap-3 p-4"><Avatar name={u.name} size={38} /><span className="leading-tight"><span className="block text-[13px] font-semibold">{u.name}</span><span className="text-xs text-muted">{u.sub}</span></span></Link>)}</div>}
      <div className="max-w-2xl space-y-5">{posts.map((p) => <PostCard key={p.id} post={p} />)}{!posts.length && !people.length && <Empty title="No results" sub="Try a different keyword." />}</div>
    </>
  );
}
