import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { getSessionContext } from '@/lib/session';
import { getCompetitors } from '@/lib/data';
import { PLAN_LIMITS } from '@/lib/types';
import { AddCompetitorForm } from '@/components/competitors/AddCompetitorForm';

export default async function NewCompetitorPage() {
  const session = (await getSessionContext())!;
  const competitors = await getCompetitors(session.workspace.id);
  const limits = PLAN_LIMITS[session.workspace.plan];

  if (competitors.length >= limits.competitors) redirect('/competitors');

  return (
    <div className="space-y-6">
      <Link
        href="/competitors"
        className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-200"
      >
        <ArrowLeft size={15} />
        Back to competitors
      </Link>

      <div>
        <h1 className="text-2xl font-bold tracking-tight">Add a competitor</h1>
        <p className="mt-1 text-sm text-slate-500">
          We will start watching from now. The first check sets a baseline, so changes show up from
          the next run onward.
        </p>
      </div>

      <AddCompetitorForm limits={limits} planName={session.workspace.plan} />
    </div>
  );
}
