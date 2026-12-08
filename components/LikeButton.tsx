'use client';
import { useState, useTransition } from 'react';
import { Heart } from 'lucide-react';
import { toggleLike } from '@/lib/actions';

export function LikeButton({ id, liked, count, disabled }: { id: string; liked: boolean; count: number; disabled?: boolean }) {
  const [state, set] = useState({ liked, count });
  const [, start] = useTransition();
  const click = () => {
    if (disabled) return;
    const next = { liked: !state.liked, count: state.count + (state.liked ? -1 : 1) };
    set(next);
    start(() => { toggleLike(id, next.liked); });
  };
  return (
    <button onClick={click} aria-pressed={state.liked} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition hover:bg-surface2 ${state.liked ? 'text-brand' : 'text-muted'}`}>
      <Heart size={15} className={state.liked ? 'fill-brand' : ''} /> {state.count}
    </button>
  );
}
