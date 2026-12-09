import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireProfile } from '@/lib/session';
import { getUser, profileActivity } from '@/lib/data';
import { ProfileCard } from '@/components/ProfileCard';
export default async function UserPage({ params, searchParams }: { params: { id: string }; searchParams: { tab?: string } }) {
  const me = await requireProfile();
  const u = await getUser(params.id);
  if (!u) notFound();
  const self = u.id === me.id;
  return <ProfileCard self={self} user={u} tab={searchParams.tab} base={`/app/users/${u.id}`} activity={await profileActivity(u.id)} actions={self ? <Link href="/app/profile/edit" className="btn-primary">Edit Profile</Link> : <Link href={`/app/messages?new=1&to=${u.id}&q=${encodeURIComponent(u.full_name)}`} className="btn-primary">Send Message</Link>} />;
}
