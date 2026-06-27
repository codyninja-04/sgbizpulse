import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getSessionContext } from '@/lib/session';
import { WorkspaceSetup } from '@/components/workspace/WorkspaceSetup';

// One-time setup after sign-up. Sits outside the (app) group on purpose, since
// the (app) layout redirects here whenever a workspace is missing.
export default async function OnboardingPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const session = await getSessionContext();
  if (session) redirect('/dashboard');

  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-6 py-12">
      <p className="font-mono text-sm uppercase tracking-widest text-opportunity">Setup</p>
      <h1 className="mt-3 text-2xl font-bold tracking-tight">Tell us about your business</h1>
      <p className="mt-2 text-sm text-slate-400">
        This gives Claude the context to write briefs that actually fit your market. You can change
        any of it later in settings.
      </p>
      <div className="mt-8">
        <WorkspaceSetup />
      </div>
    </main>
  );
}
