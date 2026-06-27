import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getSessionContext } from '@/lib/session';
import { getUnreadCount } from '@/lib/data';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';

// Shell for signed-in pages. Requires auth. A user with no workspace yet is
// pushed to onboarding so the rest of the app can assume a workspace exists.
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const session = await getSessionContext();
  if (!session) redirect('/onboarding');

  const unread = await getUnreadCount(session.workspace.id);
  const name = session.workspace.own_company_name ?? session.workspace.name;

  return (
    <div className="min-h-screen md:flex">
      <Sidebar workspaceName={name} unreadCount={unread} />
      <div className="flex-1">
        <Header workspaceName={name} />
        <main className="mx-auto max-w-4xl px-4 py-6 md:px-8 md:py-10">{children}</main>
      </div>
    </div>
  );
}
