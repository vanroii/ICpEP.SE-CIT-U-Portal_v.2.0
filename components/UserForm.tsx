'use client';
import Link from 'next/link';
import { useState } from 'react';
import { resetUserPassword, saveUser, setUserActive } from '@/lib/actions';
import type { Profile } from '@/lib/types';

const SUMMARY: Record<string, string> = {
  student: 'Student: Home feed, events, messages, profile, view other users’ profiles.',
  officer: 'Officer: content management, member masterlist & applications, member activities, analytics, mail.',
  faculty: 'Faculty: student masterlist, officer assignment, organization activities, content, analytics, mail.',
  admin: 'Administrator: users, roles & permissions, profiles, moderation, settings, analytics, audit log.',
};
const L = ({ children }: { children: React.ReactNode }) => <label className="mb-1 block text-xs font-medium text-ink">{children}</label>;
const Sw = ({ on, set, label }: { on: boolean; set: (v: boolean) => void; label: string }) => (
  <button type="button" onClick={() => set(!on)} className="flex items-center gap-2 text-[13px] text-ink" aria-pressed={on}>{label}
    <span className={`relative h-5 w-10 rounded-full transition ${on ? 'bg-brand' : 'bg-tint'}`}><span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition ${on ? 'left-[22px]' : 'left-0.5'}`} /></span></button>
);

export function UserForm({ user }: { user?: Profile | null }) {
  const initRole = user?.role === 'member' || user?.role === 'non_member' || !user ? 'student' : user.role;
  const [group, setGroup] = useState<string>(initRole);
  const [mem, setMem] = useState(user?.role === 'member' ? 'member' : 'non_member');
  const [active, setActive] = useState(user ? user.active : true);
  const [reset, setReset] = useState(!!user?.must_reset_password);
  const role = group === 'student' ? mem : group;
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1fr_380px]">
      <form action={saveUser} className="card p-6">
        <input type="hidden" name="id" value={user?.id || ''} /><input type="hidden" name="role" value={role} />
        <input type="hidden" name="status" value={active ? 'Active' : 'Deactivated'} /><input type="hidden" name="must_reset" value={reset ? '1' : '0'} />
        <h2 className="text-[19px] font-bold text-ink">Account details</h2>
        <div className="mt-3 grid gap-x-4 gap-y-3 sm:grid-cols-2">
          <div><L>First name</L><input name="first_name" required defaultValue={user?.first_name} placeholder="First name" className="input" /></div>
          <div><L>Last name</L><input name="last_name" required defaultValue={user?.last_name} placeholder="Last name" className="input" /></div>
          <div><L>Email</L><input name="email" type="email" required defaultValue={user?.email} readOnly={!!user} placeholder="name@cit.edu" className="input" /></div>
          <div><L>Student number</L><input name="student_number" defaultValue={user?.student_number || ''} placeholder="00-0000-000" className="input" /></div>
          <div><L>Program</L><select name="program" defaultValue={user?.program || 'BS Computer Engineering'} className="input"><option>BS Computer Engineering</option></select></div>
          <div><L>Year level</L><select name="year_level" defaultValue={user?.year_level || '1st year'} className="input">{['1st year', '2nd year', '3rd year', '4th year'].map((y) => <option key={y}>{y}</option>)}</select></div>
          {!user && <div className="sm:col-span-2"><L>Temporary password</L><input name="password" className="input" placeholder="Leave blank to generate one" /></div>}
        </div>
        <div className="my-5 border-t border-line" />
        <h2 className="text-[19px] font-bold text-ink">Role &amp; access</h2>
        <div className="mt-3 space-y-3">
          <div><L>Role</L><select value={group} onChange={(e) => setGroup(e.target.value)} className="input"><option value="student">Student</option><option value="officer">Officer</option><option value="faculty">Faculty</option><option value="admin">Administrator</option></select></div>
          {group === 'student' && <div><L>Membership status</L><select value={mem} onChange={(e) => setMem(e.target.value)} className="input"><option value="member">Member</option><option value="non_member">Non-Member</option></select></div>}
          {(group === 'officer' || group === 'faculty') && <div><L>Officer position / title</L><input name="officer_position" defaultValue={user?.officer_position || ''} className="input" placeholder={group === 'faculty' ? 'Faculty Adviser' : 'President, Secretary…'} /></div>}
          <div className="flex flex-col gap-3 pt-1"><Sw on={active} set={setActive} label="Account active (can log in)" /><Sw on={reset} set={setReset} label="Require password reset on next login" /></div>
        </div>
        <div className="mt-5 flex gap-3 border-t border-line pt-5"><Link href="/app/admin/users" className="btn-secondary">Cancel</Link><button className="btn-primary">{user ? 'Save Changes' : 'Create Account'}</button></div>
      </form>
      <aside className="card p-5">
        <h2 className="text-[17px] font-bold text-ink">Role access summary</h2>
        <p className="mt-2 text-[13px] text-muted">{SUMMARY[group]}</p>
        {user && <>
          <div className="my-4 border-t border-line" /><h3 className="text-sm font-bold text-ink">Danger zone</h3>
          <form action={setUserActive} className="mt-3"><input type="hidden" name="id" value={user.id} /><input type="hidden" name="back" value={`/app/admin/users/${user.id}`} />
            <button name="active" value={user.active ? '0' : '1'} className="btn-secondary h-10 w-full justify-center">{user.active ? 'Deactivate Account' : 'Activate Account'}</button></form>
          <p className="mt-2 text-xs text-muted">Deactivated users cannot log in. Data is kept.</p>
          <form action={resetUserPassword} className="mt-3"><input type="hidden" name="email" value={user.email} /><input type="hidden" name="back" value={`/app/admin/users/${user.id}`} /><button className="btn-secondary h-10 w-full justify-center">Reset Password</button></form>
        </>}
      </aside>
    </div>
  );
}
