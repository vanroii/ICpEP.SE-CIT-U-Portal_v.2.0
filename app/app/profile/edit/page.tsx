import { requireProfile } from '@/lib/session';
import { EditProfileForm } from '@/components/EditProfileForm';
export const metadata = { title: 'Edit Profile' };
export default async function Edit() {
  const me = await requireProfile();
  return <div className="mx-auto max-w-[1040px]"><EditProfileForm me={me} label={me.role === 'member' || me.role === 'officer' ? 'ICpEP Member' : ''} /></div>;
}
