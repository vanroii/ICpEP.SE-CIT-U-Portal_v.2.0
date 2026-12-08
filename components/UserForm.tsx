import Link from 'next/link';
import { saveUser, setUserActive } from '@/lib/actions';
import { Field } from './ui';
import type { Profile } from '@/lib/types';

export function UserForm({ user }: { user?: Profile | null }) {
  return (
    <div className="space-y-5">
      <form action={saveUser} className="card grid gap-4 p-6 sm:grid-cols-2">
        <input type="hidden" name="id" value={user?.id || ''} />
        <Field label="First name"><input name="first_name" required defaultValue={user?.first_name} className="input" /></Field>
        <Field label="Last name"><input name="last_name" required defaultValue={user?.last_name} className="input" /></Field>
        <Field label="Email"><input name="email" type="email" required defaultValue={user?.email} readOnly={!!user} className="input" /></Field>
        <Field label="Student number"><input name="student_number" defaultValue={user?.student_number || ''} className="input" /></Field>
        <Field label="Program"><input name="program" defaultValue={user?.program || 'BS Computer Engineering'} className="input" /></Field>
        <Field label="Year level"><input name="year_level" defaultValue={user?.year_level || ''} className="input" /></Field>
        <Field label="Role"><select name="role" defaultValue={user?.role || 'non_member'} className="input"><option value="non_member">Non-Member (CpE Student)</option><option value="member">Member (ICpEP)</option><option value="officer">ICpEP Officer</option><option value="faculty">Faculty / Adviser</option><option value="admin">Administrator</option></select></Field>
        <Field label="Officer position / title"><input name="officer_position" defaultValue={user?.officer_position || ''} className="input" placeholder="President, Faculty Adviser…" /></Field>
        <Field label="Status"><select name="status" defaultValue={user?.active === false ? 'Deactivated' : 'Active'} className="input"><option>Active</option><option>Deactivated</option></select></Field>
        {!user && <Field label="Temporary password" hint="Leave blank to generate one."><input name="password" type="text" className="input" /></Field>}
        <div className="flex justify-end gap-2 sm:col-span-2"><Link href="/app/admin/users" className="btn-secondary">Cancel</Link><button className="btn-primary">{user ? 'Save changes' : 'Create user'}</button></div>
      </form>
      {user && (
        <form action={setUserActive} className="card flex items-center justify-between gap-4 p-5"><input type="hidden" name="id" value={user.id} />
          <div><p className="text-[13px] font-semibold">{user.active ? 'Deactivate this account' : 'Reactivate this account'}</p><p className="text-xs text-muted">{user.active ? 'The user will no longer be able to log in.' : 'The user will be able to log in again.'}</p></div>
          <button name="active" value={user.active ? '0' : '1'} className={user.active ? 'btn-danger' : 'btn-primary'}>{user.active ? 'Deactivate' : 'Reactivate'}</button></form>
      )}
    </div>
  );
}
