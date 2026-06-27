import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { getSessionContext } from '@/lib/session';
import { getBrief } from '@/lib/data';
import { weekRange, shortDate } from '@/lib/format';
import { BriefRenderer } from '@/components/brief/BriefRenderer';

export default async function BriefDetailPage({ params }: { params: { id: string } }) {
  const session = (await getSessionContext())!;
  const brief = await getBrief(params.id);

  if (!brief || brief.workspace_id !== session.workspace.id) notFound();

  return (
    <div className="space-y-6">
      <Link
        href="/brief"
        className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-200"
      >
        <ArrowLeft size={15} />
        All briefs
      </Link>

      <header>
        <h1 className="text-2xl font-bold tracking-tight">
          Week of {weekRange(brief.week_start, brief.week_end)}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {brief.changes_covered} change{brief.changes_covered === 1 ? '' : 's'} covered · generated{' '}
          {shortDate(brief.generated_at)}
          {brief.was_emailed && ' · emailed'}
        </p>
      </header>

      <section className="rounded-2xl border border-edge bg-surface p-6">
        <BriefRenderer markdown={brief.brief_markdown} />
      </section>
    </div>
  );
}
