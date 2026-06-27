import { getSessionContext } from '@/lib/session';
import { getNewsMentions } from '@/lib/data';
import { PLAN_LIMITS } from '@/lib/types';
import { MarketSignal } from '@/components/dashboard/MarketSignal';

export default async function MarketPage() {
  const session = (await getSessionContext())!;
  const newsEnabled = PLAN_LIMITS[session.workspace.plan].newsAlerts;
  const signals = newsEnabled ? await getNewsMentions(session.workspace.id) : [];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Market signals</h1>
        <p className="mt-1 text-sm text-slate-500">
          Press and news mentions across the competitors you track.
        </p>
      </header>

      {!newsEnabled ? (
        <div className="rounded-2xl border border-edge bg-surface p-8 text-center">
          <p className="text-sm font-medium text-slate-200">News tracking is a Pro feature</p>
          <p className="mt-1 text-sm text-slate-500">
            Upgrade to follow press mentions and market signals as they break.
          </p>
        </div>
      ) : signals.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-edge bg-surface/40 p-10 text-center">
          <p className="text-sm text-slate-400">
            No press mentions picked up yet. We scan weekly news for each competitor name.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {signals.map((s) => (
            <MarketSignal key={s.id} signal={s} />
          ))}
        </div>
      )}
    </div>
  );
}
