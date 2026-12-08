'use client';
import { useEffect, useRef, useState } from 'react';
import { FeedPost } from './FeedPost';
import { loadMorePosts } from '@/lib/actions';
import type { Post } from '@/lib/types';

export function Feed({ initial, type, scope, me, staff, openFirst }: { initial: Post[]; type: string; scope: string; me: { id: string; name: string; avatar?: string | null }; staff?: boolean; openFirst?: boolean }) {
  const [posts, setPosts] = useState(initial);
  const [done, setDone] = useState(initial.length < 5);
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { setPosts(initial); setDone(initial.length < 5); }, [initial, type]);
  useEffect(() => {
    const el = end.current; if (!el || done) return;
    const io = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting || busy) return;
      setBusy(true);
      const more = await loadMorePosts(posts.length, type, scope);
      setPosts((p) => [...p, ...more]); if (more.length < 5) setDone(true); setBusy(false);
    }, { rootMargin: '300px' });
    io.observe(el);
    return () => io.disconnect();
  }, [posts.length, done, busy, type, scope]);
  return (
    <div className="space-y-4">
      {posts.map((p, i) => <FeedPost key={p.id} post={p} me={me} staff={staff} open={openFirst && i === 0} />)}
      {!done && (
        <div ref={end} className="card p-5" aria-label="Loading more posts"><div className="flex gap-3"><div className="brand-grad h-8 w-8 rounded-full opacity-80" /><div className="flex-1 space-y-2"><div className="h-2.5 rounded bg-tint" /><div className="h-2 w-2/3 rounded bg-surface2" /></div></div><div className="mt-4 h-24 rounded bg-surface2" /><p className="mt-4 text-center text-xs text-muted">Loading more posts…</p></div>
      )}
      {done && <p className="py-4 text-center text-[11px] text-faint">{posts.length ? 'You are all caught up · No more posts' : 'Nothing here yet'}</p>}
    </div>
  );
}
