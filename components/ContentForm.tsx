'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { saveContent } from '@/lib/actions';
import { MediaEditor } from './MediaEditor';
import { RichText } from './RichText';
import type { Post } from '@/lib/types';

const lbl = 'mb-1 block text-xs text-ink';
const TOOLS: [string, string, string][] = [['B', '**', '**'], ['I', '_', '_'], ['U', '<u>', '</u>'], ['H1', '# ', ''], ['H2', '## ', ''], ['• List', '- ', ''], ['1. List', '1. ', ''], ['Link', '[', '](https://)'], ['Image', '![', '](https://)']];
export function ContentForm({ post, userId, canArchive = true }: { post?: Post | null; userId: string; canArchive?: boolean }) {
  const initialMedia = post?.cover_url ? [post.cover_url, ...post.media.filter((m) => m !== post.cover_url && m.startsWith('http'))] : (post?.media.filter((m) => m.startsWith('http')) || []);
  const draftKey = `content_draft:${userId}:${post?.id || 'new'}`;

  const [type, setType] = useState<string>(post?.type || 'event');
  const [vis, setVis] = useState<string>(post?.visibility || 'public');
  const [preview, setPreview] = useState(false);
  const [body, setBody] = useState(post?.body || '');
  const [title, setTitle] = useState(post?.title || '');
  const [summary, setSummary] = useState(post?.summary || '');
  const [eventDate, setEventDate] = useState(post?.event_date || '');
  const [startTime, setStartTime] = useState(post?.start_time || '');
  const [endTime, setEndTime] = useState(post?.end_time || '');
  const [venue, setVenue] = useState(post?.venue || '');
  const [capacity, setCapacity] = useState(post?.capacity != null ? String(post.capacity) : '');
  const [registrationOpen, setRegistrationOpen] = useState(post?.registration_open ?? true);
  const [mediaUrls, setMediaUrls] = useState<string[]>(initialMedia);
  const [mediaKey, setMediaKey] = useState(0);
  const hydrated = useRef(false);
  const ta = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(draftKey);
      if (raw) {
        const d = JSON.parse(raw);
        if (typeof d.type === 'string') setType(d.type);
        if (typeof d.vis === 'string') setVis(d.vis);
        if (typeof d.title === 'string') setTitle(d.title);
        if (typeof d.summary === 'string') setSummary(d.summary);
        if (typeof d.body === 'string') setBody(d.body);
        if (typeof d.eventDate === 'string') setEventDate(d.eventDate);
        if (typeof d.startTime === 'string') setStartTime(d.startTime);
        if (typeof d.endTime === 'string') setEndTime(d.endTime);
        if (typeof d.venue === 'string') setVenue(d.venue);
        if (typeof d.capacity === 'string') setCapacity(d.capacity);
        if (typeof d.registrationOpen === 'boolean') setRegistrationOpen(d.registrationOpen);
        if (Array.isArray(d.mediaUrls)) {
          setMediaUrls(d.mediaUrls);
          setMediaKey((k) => k + 1);
        }
      }
    } catch { /* ignore */ }
    hydrated.current = true;
  }, [draftKey]);

  useEffect(() => {
    if (!hydrated.current) return;
    try {
      const hasContent = !!(title || summary || body || eventDate || startTime || endTime || venue || capacity || mediaUrls.length);
      if (!post && !hasContent) {
        localStorage.removeItem(draftKey);
      } else {
        localStorage.setItem(draftKey, JSON.stringify({
          type, vis, title, summary, body, eventDate, startTime, endTime, venue, capacity, registrationOpen, mediaUrls,
        }));
      }
    } catch { /* ignore */ }
  }, [draftKey, post, type, vis, title, summary, body, eventDate, startTime, endTime, venue, capacity, registrationOpen, mediaUrls]);

  const clearDraft = () => {
    try { localStorage.removeItem(draftKey); } catch { /* ignore */ }
    setType('event'); setVis('public'); setTitle(''); setSummary(''); setBody('');
    setEventDate(''); setStartTime(''); setEndTime(''); setVenue(''); setCapacity('');
    setRegistrationOpen(true); setMediaUrls([]); setMediaKey((k) => k + 1);
  };

  const wrap = ([, a, b]: [string, string, string]) => {
    const el = ta.current; if (!el) return;
    const { selectionStart: st, selectionEnd: en } = el;
    const next = body.slice(0, st) + a + body.slice(st, en) + b + body.slice(en);
    setBody(next); requestAnimationFrame(() => { el.focus(); el.setSelectionRange(st + a.length, en + a.length); });
  };
  return (
    <>
      <div className="mb-6 flex items-start justify-between gap-3">
        <div><h1 className="text-[26px] font-bold tracking-tight text-ink">{post ? 'Edit Content' : 'Create Content'}</h1><p className="mt-1 text-xs text-muted">Draft, schedule and publish. Event fields appear when the type is Event.</p></div>
        <div className="flex items-center gap-2">
          {!post && !!(title || summary || body || mediaUrls.length) && (
            <button type="button" onClick={clearDraft} className="btn-secondary px-4">Clear draft</button>
          )}
          <button type="button" onClick={() => setPreview((v) => !v)} className="btn-secondary px-5">{preview ? 'Close preview' : 'Preview'}</button>
        </div>
      </div>
      {preview && (
        <div className="card mb-5 p-6"><p className="text-xs uppercase tracking-wide text-muted">{type}</p><h2 className="mt-1 text-xl font-bold text-ink">{title || 'Untitled'}</h2><RichText text={body || 'Nothing written yet.'} className="mt-3 text-sm leading-relaxed text-ink" /></div>
      )}
      <form action={saveContent} onSubmit={() => { try { localStorage.removeItem(draftKey); } catch { /* ignore */ } }} className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        <input type="hidden" name="id" value={post?.id || ''} />
        <section className="card space-y-4 p-6">
          <div><label className={lbl}>Content type</label><select name="type" value={type} onChange={(e) => setType(e.target.value)} className="input w-full"><option value="event">Event</option><option value="news">News</option><option value="announcement">Announcement</option><option value="post">Post</option></select></div>
          <div><label className={lbl}>Title</label><input name="title" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Enter a title" className="input w-full" /></div>
          <div><label className={lbl}>Summary</label><textarea name="summary" rows={2} value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Short summary shown on cards" className="input w-full" /></div>
          <div>
            <label className={lbl}>Body</label>
            <div className="flex flex-wrap gap-2 rounded-xl bg-tint p-2.5">{TOOLS.map((t) => <button key={t[0]} type="button" onClick={() => wrap(t)} className="rounded-lg border border-line bg-surface px-3 py-1 text-xs text-ink hover:bg-surface2">{t[0]}</button>)}</div>
            <textarea ref={ta} name="body" rows={9} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write the full content here..." className="input mt-3 w-full" />
          </div>
          {type === 'event' && (
            <div className="rounded-xl border border-line bg-tint/40 p-4">
              <h3 className="mb-3 text-sm font-bold text-ink">Event details</h3>
              <div className="grid gap-3 sm:grid-cols-3">
                <div><label className={lbl}>Date</label><input type="date" name="event_date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} className="input w-full" /></div>
                <div><label className={lbl}>Start time</label><input name="start_time" value={startTime} onChange={(e) => setStartTime(e.target.value)} placeholder="2:00 PM" className="input w-full" /></div>
                <div><label className={lbl}>End time</label><input name="end_time" value={endTime} onChange={(e) => setEndTime(e.target.value)} placeholder="5:00 PM" className="input w-full" /></div>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr]">
                <div><label className={lbl}>Venue</label><input name="venue" value={venue} onChange={(e) => setVenue(e.target.value)} placeholder="CIT-U Auditorium" className="input w-full" /></div>
                <div><label className={lbl}>Capacity</label><input type="number" min={0} name="capacity" value={capacity} onChange={(e) => setCapacity(e.target.value)} placeholder="120" className="input w-full" /></div>
              </div>
              <label className="mt-3 flex items-center gap-2 text-[13px] text-ink"><input type="checkbox" name="registration_open" checked={registrationOpen} onChange={(e) => setRegistrationOpen(e.target.checked)} className="accent-brand" /> Open registration</label>
            </div>
          )}
        </section>
        <aside className="card p-5">
          <h2 className="text-[17px] font-bold text-ink">Publish settings</h2>
          <div className="mt-3"><MediaEditor key={mediaKey} userId={userId} initial={mediaUrls} onChange={setMediaUrls} /></div>
          <p className="mt-4 text-xs text-muted">Visibility</p>
          <input type="hidden" name="visibility" value={vis} />
          <div className="mt-2 space-y-3 text-[13px] text-ink">
            {[['public', 'Public (everyone)'], ['registered', 'Registered users'], ['members', 'Members only']].map(([v, l]) => <label key={v} className="flex cursor-pointer items-center gap-2.5"><input type="radio" checked={vis === v} onChange={() => setVis(v)} className="accent-brand" /> {l}</label>)}
          </div>
          <div className="mt-4 space-y-3 border-t border-line pt-4">
            <button name="intent" value="published" className="btn-primary w-full justify-center py-3">{post?.status === 'published' ? 'Save & keep published' : 'Publish'}</button>
            <button name="intent" value="draft" className="btn-secondary w-full justify-center py-3">Save as Draft</button>
            {canArchive && <button name="intent" value="archived" className="w-full py-2 text-sm font-medium text-ink hover:underline">Archive</button>}
          </div>
          <p className="mt-3 text-xs text-muted">Publishing notifies relevant users.</p>
          {post?.type === 'event' && <Link href={`/app/content/${post.id}/registrations`} className="btn-secondary mt-3 w-full justify-center">View registrations &amp; attendance</Link>}
        </aside>
      </form>
    </>
  );
}
