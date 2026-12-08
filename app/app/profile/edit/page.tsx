import Link from 'next/link';
import { requireProfile } from '@/lib/session';
import { updateProfile } from '@/lib/actions';
import { Avatar, Field, PageHeader } from '@/components/ui';
export const metadata = { title: 'Edit Profile' };
export default async function Edit() {
  const me = await requireProfile();
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Edit profile" back={{ href: '/app/profile', label: 'Profile' }} />
      <form action={updateProfile} encType="multipart/form-data" className="space-y-6">
        <section className="card flex flex-wrap items-center gap-5 p-6"><Avatar name={me.full_name} src={me.avatar_url} size={80} /><div className="space-y-2"><p className="text-[13px] font-semibold">Profile photo &amp; banner</p><div className="flex flex-wrap gap-3 text-xs"><label className="btn-secondary btn-sm cursor-pointer">Change photo<input type="file" name="avatar" accept="image/*" className="sr-only" /></label><label className="btn-secondary btn-sm cursor-pointer">Change banner<input type="file" name="banner" accept="image/*" className="sr-only" /></label></div><p className="text-[11px] text-faint">PNG or JPG, up to 2 MB.</p></div></section>
        <section className="card grid gap-4 p-6 sm:grid-cols-2">
          <Field label="Display name"><input name="display_name" defaultValue={me.full_name} className="input" required /></Field>
          <Field label="School email"><input value={me.email} readOnly disabled className="input opacity-70" /></Field>
          <Field label="Student number"><input value={me.student_number || ''} readOnly disabled className="input opacity-70" /></Field>
          <Field label="Contact number"><input name="contact" defaultValue={me.contact || ''} className="input" /></Field>
          <Field label="Program"><input name="program" defaultValue={me.program || ''} className="input" /></Field>
          <Field label="Year level"><input name="year_level" defaultValue={me.year_level || ''} className="input" /></Field>
          <div className="sm:col-span-2"><Field label="About / bio"><textarea name="bio" rows={4} maxLength={300} defaultValue={me.bio || ''} className="input" /></Field></div>
        </section>
        <section className="card grid gap-4 p-6 sm:grid-cols-2"><h2 className="text-sm font-semibold sm:col-span-2">Change password</h2><Field label="New password"><input name="new_password" type="password" minLength={8} autoComplete="new-password" className="input" placeholder="Leave blank to keep current" /></Field></section>
        <div className="flex justify-end gap-2"><Link href="/app/profile" className="btn-secondary">Cancel</Link><button className="btn-primary">Save changes</button></div>
      </form>
    </div>
  );
}
