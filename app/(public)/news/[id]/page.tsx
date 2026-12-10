import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { ImgPh, Wrap, typeName } from '@/components/PublicBits';
import { RichText } from '@/components/RichText';
import { getPost, listPosts } from '@/lib/data';
import { getProfile } from '@/lib/session';
import { fmtDate } from '@/lib/utils';
export default async function Page({ params }: { params: { id: string } }) {
  const me = await getProfile();
  if (me) redirect(`/app/posts/${params.id}`);
  const post = await getPost(params.id, null);
  if (!post || post.type === 'event') notFound();
  const latest = (await listPosts(null, {})).filter((p) => p.type !== 'event' && p.id !== post.id).slice(0, 4);
  return (
    <Wrap className="py-5">
      <nav className="mb-6 text-xs text-muted"><Link href="/">Home</Link> <span className="mx-1">›</span> <Link href="/news" className="text-ink">News</Link> <span className="text-ink">› {post.title.length > 28 ? 'Headline placeholder' : post.title}</span></nav>
      <div className="grid gap-8 lg:grid-cols-[1fr_330px]">
        <article className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-muted"><span className="badge-outline">{typeName(post.type)}</span>{fmtDate(post.published_at || post.created_at)} · Posted by {post.author?.name}</div>
          <h1 className="mt-3 text-[34px] font-bold leading-tight tracking-tight text-ink">{post.title}</h1>
          {post.cover_url ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={post.cover_url} alt="" className="mt-4 h-auto max-h-[560px] w-full rounded-lg bg-surface2 object-contain" /> : <ImgPh dark label="Cover image" className="mt-4 h-[250px] w-full" />}
          <RichText text={post.body} className="mt-5 space-y-4 text-sm leading-relaxed text-muted" />
          <section id="comments" className="mt-6 rounded-xl border border-line bg-surface2 p-4"><h2 className="text-[15px] font-semibold">Comments</h2><p className="mt-1.5 text-xs text-muted">Log in to view and add comments on posts.</p><Link href={`/login?next=/app/posts/${post.id}`} className="btn-primary mt-3">Log In to Comment</Link></section>
        </article>
        <aside className="self-start rounded-xl border border-line bg-surface p-4 shadow-card"><h2 className="mb-2 text-[15px] font-semibold">Latest updates</h2><ul className="divide-y divide-line">{latest.map((p) => <li key={p.id} className="py-3"><Link href={`/news/${p.id}`} className="text-[13px] text-ink hover:text-brand-dark">{p.title}</Link><p className="mt-2 text-[11px] text-muted">{fmtDate(p.published_at || p.created_at, { month: 'short', day: 'numeric' })}</p></li>)}</ul></aside>
      </div>
    </Wrap>
  );
}
