import Link from 'next/link';
import { Plus } from 'lucide-react';
import { getSessionContext } from '@/lib/session';
import {
  getCompetitors,
  getRecentChanges,
  getUnreadCount,
  getLatestBrief,
} from '@/lib/data';
import { PLAN_LIMITS } from '@/lib/types';
import { weekRange } from '@/lib/format';
import { IntelligenceCard } from '@/components/dashboard/IntelligenceCard';
import { AlertBadge } from '@/components/dashboard/AlertBadge';
import { ActivityChart, type ActivityPoint } from '@/components/dashboard/ActivityChart';
import { MonitorButton } from '@/components/dashboard/MonitorButton';
import { ChangeTimeline } from '@/components/competitors/ChangeTimeline';
import { BriefRenderer } from '@/components/brief/BriefRenderer';
import { GenerateBriefButton } from '@/components/brief/GenerateBriefButton';

export default async function DashboardPage() {
  const session = (await getSessionContext())!;
  const workspaceId = session.workspace.id;

  const [competitors, changes, unread, brief] = await Promise.all([
    getCompetitors(workspaceId),
    getRecentChanges(workspaceId, 12),
    getUnreadCount(workspaceId),
    getLatestBrief(workspaceId),
  ]);

  const highCount = changes.filter((c) => c.ai_significance === 'high').length;
  const limit = PLAN_LIMITS[session.workspace.plan].competitors;
  const activity = buildActivity(changes.map((c) => c.detected_at));

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Intelligence</h1>
          <div className="mt-1">
            <AlertBadge count={unread} />
          </div>
        </div>
        <MonitorButton />
      </header>

      {/* The weekly brief is the hero element of the dashboard. */}
      <section className="rounded-2xl border border-edge bg-gradient-to-b from-surface to-surface/40 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-opportunity">
              Weekly brief
            </p>
            <h2 className="mt-1 text-lg font-semibold">
              {brief ? `Week of ${weekRange(brief.week_start, brief.week_end)}` : 'No brief yet'}
            </h2>
          </div>
          {brief ? (
            <Link
              href={`/brief/${brief.id}`}
              className="text-sm text-opportunity hover:underline"
            >
              Open full brief
            </Link>
          ) : (
            <GenerateBriefButton label="Generate first brief" />
          )}
        </div>

        <div className="mt-5">
          {brief ? (
            <BriefRenderer markdown={truncateBrief(brief.brief_markdown)} />
          ) : (
            <p className="text-sm text-slate-400">
              Once you are tracking competitors, your first brief will summarise their week here.
              You can also generate one now.
            </p>
          )}
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <IntelligenceCard
          label="Competitors"
          value={`${competitors.length}/${limit}`}
          hint={`${session.workspace.plan} plan`}
        />
        <IntelligenceCard label="Unread" value={unread} accent={unread > 0 ? 'high' : 'default'} />
        <IntelligenceCard
          label="High signal"
          value={highCount}
          accent={highCount > 0 ? 'high' : 'default'}
          hint="recent"
        />
        <IntelligenceCard
          label="Tracked changes"
          value={changes.length}
          accent="opportunity"
          hint="recent"
        />
      </section>

      <ActivityChart data={activity} />

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Latest activity</h2>
          <Link href="/competitors/new" className="inline-flex items-center gap-1.5 text-sm text-opportunity hover:underline">
            <Plus size={15} />
            Add competitor
          </Link>
        </div>
        <ChangeTimeline
          changes={changes}
          showCompetitor
          emptyHint={
            competitors.length === 0
              ? 'Add your first competitor to start tracking their moves.'
              : 'No changes detected yet. Try Check now, or wait for the daily sweep.'
          }
        />
      </section>
    </div>
  );
}

// Last 14 days of change counts, oldest to newest, for the activity histogram.
function buildActivity(timestamps: string[]): ActivityPoint[] {
  const days: ActivityPoint[] = [];
  const counts = new Map<string, number>();
  for (const ts of timestamps) {
    const key = ts.slice(0, 10);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    days.push({
      day: d.toLocaleDateString('en-SG', { weekday: 'short' }),
      count: counts.get(key) ?? 0,
    });
  }
  return days;
}

// Show the first two sections inline; the full read lives on the brief page.
function truncateBrief(markdown: string): string {
  const lines = markdown.split('\n');
  let headings = 0;
  const out: string[] = [];
  for (const line of lines) {
    if (line.startsWith('## ')) {
      headings += 1;
      if (headings > 2) break;
    }
    out.push(line);
  }
  return out.join('\n');
}
