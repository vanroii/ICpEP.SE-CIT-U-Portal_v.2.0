'use client';
import Link from 'next/link';
import { useState } from 'react';
import { updateProfile } from '@/lib/actions';
import { Avatar } from './ui';
import type { Profile } from '@/lib/types';

const initials = (n: string) => n.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
export function EditProfileForm({ me, label }: { me: Profile; label: string }) {
  const [name, setName] = useState(me.full_name);
  const [avatar, setAvatar] = useState<string | null | undefined>(me.avatar_url);
  const [banner, setBanner] = useState<string | null | undefined>(me.banner_url);
  const [removed, setRemoved] = useState(false);
  const pick = (set: (v: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => { const f = e.target.files?.[0]; if (f) { set(URL.createObjectURL(f)); setRemoved(false); } };
  const handle = '@' + me.email.split('@')[0];
  const lbl = 'mb-1 block text-xs font-medium text-muted';
  return (
    <form action={updateProfile} encType="multipart/form-data" className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
      <input type="hidden" name="remove_avatar" value={removed ? '1' : ''} />
      <section className="card space-y-4 p-7">
        <div><h1 className="text-[26px] font-bold text-ink">Edit profile</h1><p className="mt-1 text-sm text-muted">Change how others see you on ICpEP.SE CIT-U.</p></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className={lbl}>Display name</label><input name="display_name" value={name} onChange={(e) => setName(e.target.value)} className="input w-full" required /></div>
          <div><label className={lbl}>School email</label><input value={me.email} readOnly disabled className="input w-full opacity-70" /></div>
          <div><label className={lbl}>Student number</label><input value={me.student_number || ''} readOnly disabled className="input w-full opacity-70" /></div>
          <div><label className={lbl}>Contact number</label><input name="contact" defaultValue={me.contact || ''} className="input w-full" /></div>
          <div><label className={lbl}>Program</label><input name="program" defaultValue={me.program || ''} className="input w-full" /></div>
          <div><label className={lbl}>Year level</label><input name="year_level" defaultValue={me.year_level || ''} className="input w-full" /></div>
        </div>
        <div><label className={lbl}>About me</label><textarea name="bio" rows={4} maxLength={300} defaultValue={me.bio || ''} className="input w-full" /></div>
        <div><label className={lbl}>New password</label><input name="new_password" type="password" minLength={8} autoComplete="new-password" className="input w-full" placeholder="Leave blank to keep current" /></div>
        <div className="flex gap-3 pt-1"><Link href="/app/profile" className="btn-secondary px-6">Cancel</Link><button className="btn-primary">Save changes</button></div>
      </section>
      <aside className="card p-5">
        <h2 className="text-[15px] font-bold text-ink">Live preview</h2>
        <div className="mt-4 overflow-hidden rounded-2xl border border-line">
          <div className="h-[84px] bg-tint">{banner && /* eslint-disable-next-line @next/next/no-img-element */ <img src={banner} alt="" className="h-full w-full object-cover" />}</div>
          <div className="px-4 pb-4">
            <span className="-mt-8 block w-fit rounded-full border-4 border-surface bg-surface">{avatar && !removed ? <Avatar name={name} src={avatar} size={64} /> : <span className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-navy to-brand text-lg font-bold text-white">{initials(name)}</span>}</span>
            <p className="mt-2 text-[17px] font-bold text-ink">{name}</p>
            <p className="text-xs text-muted">{handle}</p>
            <div className="mt-2 flex flex-wrap gap-2"><span className="rounded-full bg-tint px-2.5 py-0.5 text-[11px] font-medium text-ink">CpE Student</span>{label && <span className="rounded-full bg-brand px-2.5 py-0.5 text-[11px] font-medium text-white">{label}</span>}</div>
          </div>
        </div>
        <div className="mt-4 space-y-3">
          <label className="btn-secondary w-full cursor-pointer justify-center">Change photo<input type="file" name="avatar" accept="image/png,image/jpeg" className="sr-only" onChange={pick((v) => setAvatar(v))} /></label>
          <label className="btn-secondary w-full cursor-pointer justify-center">Change banner<input type="file" name="banner" accept="image/png,image/jpeg" className="sr-only" onChange={pick((v) => setBanner(v))} /></label>
          <button type="button" onClick={() => { setRemoved(true); setAvatar(null); }} className="btn-secondary w-full justify-center">Remove photo</button>
        </div>
        <p className="mt-3 text-[11px] leading-snug text-muted">JPG or PNG, up to 5 MB. Use the image editor to crop before saving.</p>
      </aside>
    </form>
  );
}
