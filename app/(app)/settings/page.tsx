import { getSessionContext } from '@/lib/session';
import { PLAN_LIMITS } from '@/lib/types';
import { SettingsForm } from '@/components/workspace/SettingsForm';
import { SignOutButton } from '@/components/layout/SignOutButton';

const PLAN_BLURB: Record<string, string> = {
  free: '2 competitors, weekly brief, website monitoring',
  pro: '10 competitors, daily monitoring, job and news tracking, email delivery',
  team: '25 competitors, 3 seats, custom alert keywords, API access',
};

export default async function SettingsPage() {
  const session = (await getSessionContext())!;
  const { workspace, email } = session;
  const limits = PLAN_LIMITS[workspace.plan];

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-slate-500">Signed in as {email}</p>
      </header>

      <section>
        <h2 className="mb-3 text-sm font-medium text-slate-300">Your business</h2>
        <SettingsForm workspace={workspace} />
      </section>

      <section>
        <h2 className="mb-3 text-sm font-medium text-slate-300">Plan</h2>
        <div className="rounded-2xl border border-edge bg-surface p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-mono text-sm uppercase tracking-widest text-opportunity">
                {workspace.plan}
              </p>
              <p className="mt-1 text-sm text-slate-400">{PLAN_BLURB[workspace.plan]}</p>
            </div>
            <span className="rounded-full bg-ink px-3 py-1 text-xs text-slate-400 tabular">
              up to {limits.competitors}
            </span>
          </div>
        </div>
      </section>

      <section className="border-t border-edge pt-6">
        <SignOutButton />
      </section>
    </div>
  );
}
