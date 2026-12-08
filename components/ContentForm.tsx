import Link from 'next/link';
import { saveContent } from '@/lib/actions';
import { Field } from './ui';
import { MediaEditor } from './MediaEditor';
import type { Post } from '@/lib/types';

export function ContentForm({ post, userId }: { post?: Post | null; userId: string }) {
  return (
    <form action={saveContent} className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <input type="hidden" name="id" value={post?.id || ''} />
      <div className="space-y-5">
        <section className="card space-y-4 p-6">
          <Field label="Title"><input name="title" required defaultValue={post?.title} className="input" placeholder="Headline" /></Field>
          <Field label="Summary"><textarea name="summary" rows={2} defaultValue={post?.summary} className="input" placeholder="Short summary shown in the feed" /></Field>
          <Field label="Body"><textarea name="body" rows={9} defaultValue={post?.body} className="input" placeholder="Full text. Separate paragraphs with a blank line." /></Field>
        </section>
        <section className="card space-y-3 p-6"><h2 className="text-sm font-semibold">Images</h2><MediaEditor userId={userId} initial={post?.cover_url ? [post.cover_url, ...post.media.filter((m) => m !== post.cover_url && m.startsWith('http'))] : post?.media.filter((m) => m.startsWith('http'))} /></section>
        <section className="card grid gap-4 p-6 sm:grid-cols-2">
          <h2 className="text-sm font-semibold sm:col-span-2">Event details (events only)</h2>
          <Field label="Date"><input type="date" name="event_date" defaultValue={post?.event_date || ''} className="input" /></Field>
          <Field label="Venue"><input name="venue" defaultValue={post?.venue || ''} className="input" /></Field>
          <Field label="Start time"><input name="start_time" defaultValue={post?.start_time || ''} placeholder="2:00 PM" className="input" /></Field>
          <Field label="End time"><input name="end_time" defaultValue={post?.end_time || ''} placeholder="5:00 PM" className="input" /></Field>
          <Field label="Capacity"><input type="number" min={0} name="capacity" defaultValue={post?.capacity ?? ''} className="input" /></Field>
          <label className="flex items-center gap-2 pt-6 text-[13px]"><input type="checkbox" name="registration_open" defaultChecked={post?.registration_open ?? true} className="accent-brand" /> Registration open</label>
        </section>
      </div>
      <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
        <section className="card space-y-4 p-5">
          <Field label="Content type"><select name="type" defaultValue={post?.type || 'post'} className="input"><option value="post">Post</option><option value="news">News</option><option value="announcement">Announcement</option><option value="event">Event</option></select></Field>
          <Field label="Visibility"><select name="visibility" defaultValue={post?.visibility || 'public'} className="input"><option value="public">Public (everyone)</option><option value="registered">Registered users</option><option value="members">Members only</option></select></Field>
          <div className="flex flex-col gap-2 pt-1">
            <button name="intent" value="published" className="btn-primary">{post?.status === 'published' ? 'Save & keep published' : 'Publish'}</button>
            <button name="intent" value="draft" className="btn-secondary">Save as draft</button>
            <Link href="/app/content" className="btn-ghost text-center">Cancel</Link>
          </div>
        </section>
      </aside>
    </form>
  );
}
