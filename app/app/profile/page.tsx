import Link from 'next/link';
import { requireProfile } from '@/lib/session';
import { profileActivity } from '@/lib/data';
import { ProfileCard } from '@/components/ProfileCard';
export const metadata = { title: 'My Profile' };
export default async function Profile({ searchParams }: { searchParams: { tab?: string } }) {
  const me = await requireProfile();
  return <ProfileCard self user={me} tab={searchParams.tab} base="/app/profile" activity={await profileActivity(me.id)} actions={<><Link href="/app/profile/edit" className="btn-primary">Edit Profile</Link><Link href="/app/messages" className="btn-secondary px-3" aria-label="More">···</Link></>} />;
}
