import Link from 'next/link';
import { Plus } from 'lucide-react';
import { getSessionContext } from '@/lib/session';
import { getCompetitors, getChangeCountsByCompetitor } from '@/lib/data';
import { PLAN_LIMITS } from '@/lib/types';
import { CompetitorCard } from '@/components/competitors/CompetitorCard';

export default async function CompetitorsPage() {
  const session = (await getSessionContext())!;
  const [competitors, counts] = await Promise.all([
    getCompetitors(session.workspace.id),
    getChangeCountsByCompetitor(session.workspace.id),
  ]);

  const limit = PLAN_LIMITS[session.workspace.plan].competitors;
  const atLimit = competitors.length >= limit;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Competitors</h1>
          <p className="mt-1 text-sm text-slate-500">
            Tracking {competitors.length} of {limit} on your {session.workspace.plan} plan
          </p>
        </div>
        {!atLimit && (
          <Link
            href="/competitors/new"
            className="inline-flex items-center gap-2 rounded-full bg-opportunity px-4 py-2 text-sm font-medium text-ink hover:bg-cyan-300"
          >
            <Plus size={16} />
            Add competitor
          </Link>
        )}
      </header>

      {competitors.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-edge bg-surface/40 p-10 text-center">
          <p className="text-sm text-slate-400">You are not tracking anyone yet.</p>
          <Link
            href="/competitors/new"
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-opportunity px-4 py-2 text-sm font-medium text-ink hover:bg-cyan-300"
          >
            <Plus size={16} />
            Track your first competitor
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {competitors.map((c) => (
            <CompetitorCard
              key={c.id}
              competitor={c}
              unreadCount={counts[c.id]?.unread ?? 0}
              changeCount={counts[c.id]?.total ?? 0}
            />
          ))}
        </div>
      )}

      {atLimit && (
        <p className="rounded-xl border border-edge bg-surface p-4 text-sm text-slate-400">
          You have hit your {session.workspace.plan} plan limit of {limit} competitors. Upgrade in
          settings to track more.
        </p>
      )}
    </div>
  );
}
