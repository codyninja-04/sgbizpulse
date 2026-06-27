import { getSessionContext } from '@/lib/session';
import { getBriefs } from '@/lib/data';
import { weekRange } from '@/lib/format';
import { BriefRenderer } from '@/components/brief/BriefRenderer';
import { BriefCard } from '@/components/brief/BriefCard';
import { GenerateBriefButton } from '@/components/brief/GenerateBriefButton';

export default async function BriefPage() {
  const session = (await getSessionContext())!;
  const briefs = await getBriefs(session.workspace.id);
  const [latest, ...older] = briefs;

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Weekly brief</h1>
          <p className="mt-1 text-sm text-slate-500">
            Your competitive week, written in plain English.
          </p>
        </div>
        <GenerateBriefButton />
      </header>

      {!latest ? (
        <div className="rounded-2xl border border-dashed border-edge bg-surface/40 p-10 text-center">
          <p className="text-sm text-slate-400">
            No briefs yet. Generate one now, or wait for the Monday morning run.
          </p>
        </div>
      ) : (
        <section className="rounded-2xl border border-edge bg-surface p-6">
          <p className="font-mono text-xs uppercase tracking-widest text-opportunity">
            Week of {weekRange(latest.week_start, latest.week_end)}
          </p>
          <p className="mt-1 mb-5 text-xs text-slate-500">
            {latest.changes_covered} change{latest.changes_covered === 1 ? '' : 's'} covered
          </p>
          <BriefRenderer markdown={latest.brief_markdown} />
        </section>
      )}

      {older.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-semibold">Archive</h2>
          <div className="space-y-3">
            {older.map((b) => (
              <BriefCard key={b.id} brief={b} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
