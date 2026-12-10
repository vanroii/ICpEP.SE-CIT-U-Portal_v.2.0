'use client';
import Link from 'next/link';
import { useRef, useState, useTransition } from 'react';
import { Heart, MessageCircle } from 'lucide-react';
import { Avatar } from './ui';
import { InlineRichText, RichText } from './RichText';
import { commentInline, deleteContent, loadComments, toggleLike, toggleRegistration } from '@/lib/actions';
import { fmtDate, timeAgo } from '@/lib/utils';
import type { Comment, Post } from '@/lib/types';

const typeLabel: Record<string, string> = { event: 'Event', news: 'News', post: 'Post', announcement: 'Announcement' };

export function FeedPost({ post, me, staff, open }: { post: Post; me: { id: string; name: string; avatar?: string | null }; staff?: boolean; open?: boolean }) {
  const [liked, setLiked] = useState(post.liked);
  const [likes, setLikes] = useState(post.likes);
  const [comments, setComments] = useState<Comment[] | null>(null);
  const [count, setCount] = useState(post.comments);
  const [text, setText] = useState('');
  const [menu, setMenu] = useState(false);
  const [, start] = useTransition();
  const input = useRef<HTMLInputElement>(null);
  const href = post.type === 'event' ? `/app/events/${post.id}` : `/app/posts/${post.id}`;
  const hasImg = !!post.cover_url || post.media.length > 0;

  const like = () => { const n = !liked; setLiked(n); setLikes((c) => c + (n ? 1 : -1)); start(() => { toggleLike(post.id, n); }); };
  const showComments = () => { if (comments) { setComments(null); return; } start(async () => { setComments((await loadComments(post.id)).filter((c) => !c.hidden)); }); };
  if (open && comments === null && count > 0 && typeof window !== 'undefined' && !(FeedPost as any)[`_o${post.id}`]) { (FeedPost as any)[`_o${post.id}`] = 1; start(async () => { setComments((await loadComments(post.id)).filter((c) => !c.hidden)); }); }
  const send = (e: React.FormEvent) => { e.preventDefault(); const b = text.trim(); if (!b) return; setText(''); start(async () => { const c = await commentInline(post.id, b); if (c) { setComments((p) => [...(p || []), c]); setCount((n) => n + 1); } }); };

  return (
    <article className="card overflow-hidden">
      <div className="flex items-start gap-3 px-5 pt-4">
        <Link href={`/app/users/${post.author?.id}`}><Avatar name={post.author?.name} size={34} /></Link>
        <div className="min-w-0 flex-1 leading-tight"><Link href={`/app/users/${post.author?.id}`} className="block truncate text-[13px] font-semibold text-ink hover:underline">{post.author?.name || 'ICpEP.SE'}</Link><p className="truncate text-[11px] text-muted">{post.author?.position} · {timeAgo(post.published_at || post.created_at)}</p></div>
        <div className="relative flex items-center gap-1.5">
          {post.visibility === 'members' && <span className="badge-brand">Members only</span>}
          <span className="badge">{typeLabel[post.type]}</span>
          <button aria-label="More" onClick={() => setMenu((m) => !m)} className="px-1 text-muted hover:text-ink">···</button>
          {menu && <div className="absolute right-0 top-7 z-10 w-36 overflow-hidden rounded-lg border border-line bg-surface text-[13px] shadow-pop"><Link href={href} className="block px-3 py-2 hover:bg-surface2">Open post</Link>{staff && <Link href={`/app/content/${post.id}/edit`} className="block px-3 py-2 hover:bg-surface2">Edit</Link>}{staff && <form action={deleteContent}><input type="hidden" name="id" value={post.id} /><input type="hidden" name="back" value="/app/home" /><button className="block w-full px-3 py-2 text-left text-red-500 hover:bg-surface2">Delete</button></form>}<Link href={`/app/users/${post.author?.id}`} className="block px-3 py-2 hover:bg-surface2">View author</Link></div>}
        </div>
      </div>
      <div className="px-5 pb-3 pt-3">
        <Link href={href}><h3 className="text-[15px] font-semibold leading-snug text-ink hover:text-brand-dark">{post.title}</h3></Link>
        {post.summary ? (
          <p className="mt-1.5 whitespace-pre-line text-[13px] leading-relaxed text-muted"><InlineRichText text={post.summary} /></p>
        ) : post.body ? (
          <RichText text={post.body} className="mt-1.5 text-[13px] leading-relaxed text-muted" />
        ) : null}
      </div>
      {hasImg && (
        <div className="mx-5 mb-3 select-none overflow-hidden" onDoubleClick={() => !liked && like()}>
          {post.cover_url ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={post.cover_url} alt="" className="h-auto max-h-[540px] w-full rounded-lg bg-surface2 object-contain" /> : <div className="post-grad flex h-[170px] items-center justify-center text-[11px] text-white/75">Post image</div>}
        </div>
      )}
      {post.type === 'event' && (
        <div className="mx-5 mb-3 flex items-center justify-between rounded bg-surface2 px-3 py-2.5">
          <div className="leading-tight"><p className="text-[13px] font-semibold">{fmtDate(post.event_date, { month: 'short', day: '2-digit' })} · {post.start_time}</p><p className="mt-0.5 text-[11px] text-muted">{post.venue} · {post.registered}/{post.capacity} registered</p></div>
          <form action={toggleRegistration}><input type="hidden" name="post_id" value={post.id} /><input type="hidden" name="mode" value={post.registered_by_me ? 'cancel' : 'register'} /><input type="hidden" name="back" value="/app/home" />
            {post.registered_by_me ? <Link href={href} className="btn-secondary btn-sm">Registered</Link> : <button className="btn-primary btn-sm">Register</button>}</form>
        </div>
      )}
      <div className="mx-5 flex items-center gap-4 border-t border-line pb-3 pt-3 text-[11px]">
        <button onClick={like} aria-pressed={liked} className="flex items-center gap-1.5 font-semibold text-ink"><Heart size={15} className={liked ? 'fill-brand text-brand' : 'text-ink'} />{likes} likes</button>
        <button onClick={showComments} className="flex items-center gap-1.5 text-muted"><MessageCircle size={13} />{count} comments</button>
        <button onClick={() => input.current?.focus()} className="font-semibold text-ink">Comment</button>
      </div>
      {comments && (
        <div className="space-y-2.5 px-5 pb-3">
          {comments.slice(0, 3).map((c) => <div key={c.id} className="flex gap-2.5"><Avatar name={c.author} size={20} /><div className="min-w-0 flex-1 rounded-2xl bg-surface2 px-3.5 py-2"><p className="text-[11px] font-semibold">{c.author}</p><p className="text-xs text-ink/90">{c.body}</p><p className="text-[10px] text-faint">{timeAgo(c.created_at)}</p></div></div>)}
          {count > 3 && <Link href={`${href}#comments`} className="block text-[11px] text-muted hover:underline">View all {count} comments</Link>}
        </div>
      )}
      <form onSubmit={send} className="flex items-center gap-2.5 px-5 pb-4"><Avatar name={me.name} src={me.avatar} size={20} /><input ref={input} value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a comment…" className="h-9 flex-1 rounded-full border-0 bg-surface2 px-4 text-xs text-ink outline-none placeholder:text-faint focus:ring-2 focus:ring-brand/30" /></form>
    </article>
  );
}
