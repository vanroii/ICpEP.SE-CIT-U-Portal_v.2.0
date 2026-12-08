import { notFound } from 'next/navigation';
import { requireProfile } from '@/lib/session';
import { getComments, getPost } from '@/lib/data';
import { PostView } from '@/components/PostView';
import { PageHeader } from '@/components/ui';
export default async function PostPage({ params }: { params: { id: string } }) {
  const me = await requireProfile();
  const post = await getPost(params.id, me);
  if (!post) notFound();
  return (<><PageHeader title={post.title} crumb="Home › Post details" backBtn={{ href: '/app/home', label: 'Back to Home' }} /><PostView post={post} comments={await getComments(post.id)} me={me} /></>);
}
