import Link from 'next/link';
import { Calendar, Lock, MapPin, MessageCircle } from 'lucide-react';
import { Avatar, Pill } from './ui';
import { LikeButton } from './LikeButton';
import { InlineRichText } from './RichText';
import { fmtDate, timeAgo } from '@/lib/utils';
import type { Post } from '@/lib/types';

const typeLabel: Record<string, string> = { event: 'Event', news: 'News', post: 'Post', announcement: 'Announcement' };

export function PostCard({ post, base = '/app', canLike = true }: { post: Post; base?: string; canLike?: boolean }) {
  const href = post.type === 'event' ? `${base}/events/${post.id}` : base === '/app' ? `/app/posts/${post.id}` : `${base}/${post.id}`;
  const hasImg = post.cover_url || post.media.length > 0;
  return (
    <article className="card overflow-hidden">
      <div className="flex items-center gap-3 px-5 pt-4">
        <Avatar name={post.author?.name} size={38} />
        <div className="min-w-0 leading-tight">
          <p className="truncate text-[13px] font-semibold text-ink">{post.author?.name || 'ICpEP.SE'}</p>
          <p className="truncate text-[11px] text-muted">{post.author?.position} · {timeAgo(post.published_at || post.created_at)}</p>
        </div>
        <div className="ml-auto flex gap-1.5">
          {post.visibility === 'members' && <Pill tone="warn"><Lock size={10} className="mr-1" />Members</Pill>}
          <Pill tone="brand">{typeLabel[post.type]}</Pill>
        </div>
      </div>
      <Link href={href} className="block px-5 pb-3 pt-3">
        <h3 className="text-[15px] font-semibold leading-snug text-ink hover:text-brand-dark dark:hover:text-brand-light">{post.title}</h3>
        <p className="mt-1.5 line-clamp-3 text-[13px] leading-relaxed text-muted"><InlineRichText text={post.summary} /></p>
        {post.type === 'event' && (
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5"><Calendar size={13} />{fmtDate(post.event_date)} · {post.start_time}</span>
            <span className="inline-flex items-center gap-1.5"><MapPin size={13} />{post.venue}</span>
          </div>
        )}
      </Link>
      {hasImg && (
        <Link href={href} className="mx-5 mb-3 block overflow-hidden rounded-xl">
          {post.cover_url ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={post.cover_url} alt="" className="h-auto max-h-[540px] w-full rounded-lg bg-surface2 object-contain" /> : <div className="post-grad flex h-48 items-center justify-center"><span className="text-xs font-medium tracking-wide text-white/70">IMAGE</span></div>}
        </Link>
      )}
      <div className="flex items-center gap-1 border-t border-line px-3 py-1.5">
        <LikeButton id={post.id} liked={post.liked} count={post.likes} disabled={!canLike} />
        <Link href={`${href}#comments`} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-muted hover:bg-surface2"><MessageCircle size={15} />{post.comments}</Link>
        {post.type === 'event' && post.registration_open && <Link href={href} className="btn-primary btn-sm ml-auto">{post.registered_by_me ? 'Registered ✓' : 'Register'}</Link>}
      </div>
    </article>
  );
}
