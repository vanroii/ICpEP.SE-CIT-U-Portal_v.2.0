import Link from 'next/link';
import { Heart, MessageCircle } from 'lucide-react';
import { Avatar } from './ui';
import { ImgPh } from './PublicBits';
import { LikeButton } from './LikeButton';
import { addComment } from '@/lib/actions';
import { fmtDate, timeAgo } from '@/lib/utils';
import type { Comment, Post, Profile } from '@/lib/types';

export function PostView({ post, comments, me }: { post: Post; comments: Comment[]; me: Profile | null; back?: string }) {
  const vis = comments.filter((c) => !c.hidden);
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_290px]">
      <article className="card self-start p-4">
        <div className="flex items-center gap-2 text-[11px] text-muted"><span className="badge-outline">{post.type[0].toUpperCase() + post.type.slice(1)}</span>{fmtDate(post.published_at || post.created_at, { month: 'short', day: '2-digit' })} · Posted by {post.author?.name}</div>
        <div className="mt-3">{post.cover_url ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={post.cover_url} alt="" className="h-auto max-h-[480px] w-full rounded-lg bg-surface2 object-contain" /> : <ImgPh dark label="Cover image" className="h-[200px] w-full" />}</div>
        <div className="mt-4 space-y-3 text-xs leading-relaxed text-muted">{post.body.split('\n\n').map((t, i) => <p key={i}>{t}</p>)}</div>
        <div className="mt-6 flex items-center gap-2 pb-4 text-[11px]"><LikeButton id={post.id} liked={post.liked} count={post.likes} disabled={!me} /><span className="text-muted">Liked by {post.author?.name || 'Officer'} and {Math.max(0, post.likes - 1)} others</span><span className="ml-2 flex items-center gap-1 text-muted"><MessageCircle size={12} />{post.comments} comments</span></div>
      </article>
      <aside id="comments" className="card self-start p-4">
        <h2 className="text-[15px] font-semibold">Comments ({post.comments})</h2>
        <ul className="mt-3 divide-y divide-line">{vis.map((c) => <li key={c.id} className="flex gap-2.5 py-3 first:pt-0"><Avatar name={c.author} size={22} /><div className="min-w-0"><p className="text-xs"><span className="font-semibold">{c.author}</span> <span className="text-[10px] text-faint">{timeAgo(c.created_at)}</span></p><p className="mt-1 text-xs text-ink/90">{c.body}</p></div></li>)}{!vis.length && <li className="py-3 text-xs text-muted">No comments yet — be the first.</li>}</ul>
        {me && <form action={addComment} className="mt-1"><input type="hidden" name="post_id" value={post.id} /><input type="hidden" name="back" value={`/app/posts/${post.id}`} /><textarea name="body" required rows={3} placeholder="Write a comment…" className="input" /><button className="btn-primary mt-3 h-10 w-full text-xs">Post Comment</button></form>}
      </aside>
    </div>
  );
}
