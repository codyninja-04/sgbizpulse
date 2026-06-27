import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { getSessionContext } from '@/lib/session';
import { getCompetitor, getCompetitorChanges } from '@/lib/data';
import { prettyDomain, timeAgo } from '@/lib/format';
import { ChangeTimeline } from '@/components/competitors/ChangeTimeline';
import { JobPostingAlert } from '@/components/competitors/JobPostingAlert';
import { CompetitorActions } from '@/components/competitors/CompetitorActions';

export default async function CompetitorDetailPage({ params }: { params: { id: string } }) {
  const session = (await getSessionContext())!;
  const competitor = await getCompetitor(params.id);

  // RLS would already hide another workspace's competitor, this is belt and braces.
  if (!competitor || competitor.workspace_id !== session.workspace.id) notFound();

  const changes = await getCompetitorChanges(competitor.id);

  return (
    <div className="space-y-6">
      <Link
        href="/competitors"
        className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-200"
      >
        <ArrowLeft size={15} />
        Back to competitors
      </Link>

      <header className="rounded-2xl border border-edge bg-surface p-6">
        <h1 className="text-2xl font-bold tracking-tight">{competitor.name}</h1>
        <a
          href={competitor.website_url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 inline-flex items-center gap-1.5 text-sm text-opportunity hover:underline"
        >
          {prettyDomain(competitor.website_url)}
          <ExternalLink size={13} />
        </a>
        {competitor.description && (
          <p className="mt-3 text-sm text-slate-400">{competitor.description}</p>
        )}
        <p className="mt-3 text-xs text-slate-500">
          Last checked {timeAgo(competitor.last_monitored_at)}
        </p>
      </header>

      <JobPostingAlert changes={changes} />

      <CompetitorActions competitor={competitor} />

      <section>
        <h2 className="mb-3 text-lg font-semibold">Change timeline</h2>
        <ChangeTimeline
          changes={changes}
          emptyHint="No changes detected for this competitor yet."
        />
      </section>
    </div>
  );
}
