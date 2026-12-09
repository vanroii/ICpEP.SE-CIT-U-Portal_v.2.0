import { requireProfile } from '@/lib/session';
import { listUsers, messagesFor } from '@/lib/data';
import { MessengerView } from '@/components/MessengerView';
import type { MessageRecipient } from '@/components/NewMessageModal';

export const metadata = { title: 'Messages' };

export default async function Messages({
  searchParams,
}: {
  searchParams: { new?: string; to?: string; with?: string };
}) {
  const me = await requireProfile();
  const [initialMessages, allUsers] = await Promise.all([
    messagesFor(me),
    listUsers({ status: 'active' }),
  ]);

  const recipients: MessageRecipient[] = allUsers
    .filter((u) => u.id !== me.id)
    .map((u) => ({
      id: u.id,
      name: u.full_name,
      email: u.email,
      sub: u.student_number || u.role,
      avatar: u.avatar_url,
    }));

  const initialWithId = searchParams.to || searchParams.with;
  const initialOpenModal = searchParams.new === '1' && !initialWithId;

  return (
    <MessengerView
      me={{ id: me.id, name: me.full_name, avatar: me.avatar_url }}
      initialMessages={initialMessages}
      users={recipients}
      initialWithId={initialWithId}
      initialOpenModal={initialOpenModal}
    />
  );
}
