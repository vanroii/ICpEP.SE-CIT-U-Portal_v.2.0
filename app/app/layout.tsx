import { Suspense } from 'react';
import { requireProfile } from '@/lib/session';
import { navFor } from '@/lib/nav';
import { messagesFor, navCounts, notificationsFor } from '@/lib/data';
import { Sidebar } from '@/components/Sidebar';
import { TopBar } from '@/components/TopBar';
import { ChatsFab } from '@/components/ChatsFab';
import { Flash } from '@/components/Flash';

export const dynamic = 'force-dynamic';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const me = await requireProfile();
  const [counts, notifications, messages] = await Promise.all([navCounts(me), notificationsFor(me), messagesFor(me)]);
  return (
    <div className="min-h-screen">
      <Sidebar items={navFor(me.role, counts)} name={me.full_name} role={me.role} avatar={me.avatar_url} position={me.officer_position} />
      <div className="lg:pl-[248px]">
        <TopBar name={me.full_name} avatar={me.avatar_url} notifications={notifications} />
        <main className="px-4 py-6 sm:px-8">
          <Suspense><Flash /></Suspense>
          {children}
        </main>
      </div>
      <ChatsFab messages={messages} me={me.id} />
    </div>
  );
}
