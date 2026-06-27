import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowRight, Radar, FileText, Bell } from 'lucide-react';
import { getSessionContext } from '@/lib/session';

// Public marketing page. If you are already signed in and onboarded, skip
// straight to the dashboard.
export default async function HomePage() {
  const session = await getSessionContext();
  if (session) redirect('/dashboard');

  return (
    <main className="mx-auto max-w-5xl px-6 py-20">
      <nav className="flex items-center justify-between">
        <span className="font-mono text-lg font-bold tracking-tight">SGBizPulse</span>
        <div className="flex items-center gap-3 text-sm">
          <Link href="/login" className="text-slate-300 hover:text-white">
            Sign in
          </Link>
          <Link
            href="/signup"
            className="rounded-full bg-white px-4 py-2 font-medium text-ink hover:bg-slate-200"
          >
            Start free
          </Link>
        </div>
      </nav>

      <section className="mt-24 max-w-3xl">
        <p className="font-mono text-sm uppercase tracking-widest text-opportunity">
          Singapore market intelligence
        </p>
        <h1 className="mt-4 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
          Know what your competitors did this week, before your customers tell you.
        </h1>
        <p className="mt-6 text-lg text-slate-400">
          SGBizPulse watches your competitors&apos; websites, hiring and press, then has Claude
          write you one plain-English brief every Monday: what moved, what it means, and the one
          thing to do about it.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 rounded-full bg-opportunity px-6 py-3 font-medium text-ink hover:bg-cyan-300"
          >
            Track your first competitor
            <ArrowRight size={18} />
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-full border border-edge px-6 py-3 font-medium text-slate-200 hover:bg-surface"
          >
            Sign in
          </Link>
        </div>
      </section>

      <section className="mt-24 grid gap-6 sm:grid-cols-3">
        <Feature
          icon={<Radar size={20} className="text-opportunity" />}
          title="Always watching"
          body="Daily checks on competitor sites, job boards and the news. We only surface what actually changed."
        />
        <Feature
          icon={<Bell size={20} className="text-signal-medium" />}
          title="Ranked by significance"
          body="Every change is triaged high, medium or low, so a glance tells you whether to care."
        />
        <Feature
          icon={<FileText size={20} className="text-slate-300" />}
          title="A brief, not a feed"
          body="Monday mornings you get one short read, written for a busy owner, not a dump of alerts."
        />
      </section>

      <footer className="mt-28 border-t border-edge pt-8 text-sm text-slate-500">
        Built for Singapore SMEs and founders. Not financial advice.
      </footer>
    </main>
  );
}

function Feature({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <div className="rounded-2xl border border-edge bg-surface p-6">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink">{icon}</div>
      <h3 className="mt-4 font-semibold">{title}</h3>
      <p className="mt-2 text-sm text-slate-400">{body}</p>
    </div>
  );
}
