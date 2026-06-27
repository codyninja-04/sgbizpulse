'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2 } from 'lucide-react';
import type { Competitor } from '@/lib/types';

// Manage monitoring toggles and removal for a single competitor, shown on their
// detail page. Saves are per-toggle so there is no separate "save" step.
export function CompetitorActions({ competitor }: { competitor: Competitor }) {
  const router = useRouter();
  const [website, setWebsite] = useState(competitor.monitor_website);
  const [jobs, setJobs] = useState(competitor.monitor_jobs);
  const [news, setNews] = useState(competitor.monitor_news);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function patch(patchBody: Record<string, boolean>) {
    await fetch(`/api/competitors/${competitor.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patchBody),
    });
    router.refresh();
  }

  async function remove() {
    setDeleting(true);
    await fetch(`/api/competitors/${competitor.id}`, { method: 'DELETE' });
    router.push('/competitors');
    router.refresh();
  }

  return (
    <div className="space-y-4 rounded-2xl border border-edge bg-surface p-5">
      <p className="text-sm font-medium text-slate-300">Monitoring</p>
      <div className="space-y-2">
        <Row
          label="Website changes"
          checked={website}
          onChange={(v) => {
            setWebsite(v);
            patch({ monitor_website: v });
          }}
        />
        <Row
          label="Job postings"
          checked={jobs}
          onChange={(v) => {
            setJobs(v);
            patch({ monitor_jobs: v });
          }}
        />
        <Row
          label="News and press"
          checked={news}
          onChange={(v) => {
            setNews(v);
            patch({ monitor_news: v });
          }}
        />
      </div>

      <div className="border-t border-edge pt-4">
        {confirming ? (
          <div className="flex items-center gap-2">
            <button
              onClick={remove}
              disabled={deleting}
              className="rounded-full bg-signal-high px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
            >
              {deleting ? 'Removing...' : 'Confirm remove'}
            </button>
            <button
              onClick={() => setConfirming(false)}
              className="rounded-full border border-edge px-4 py-2 text-sm text-slate-300"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={() => setConfirming(true)}
            className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-signal-high"
          >
            <Trash2 size={15} />
            Stop tracking this competitor
          </button>
        )}
      </div>
    </div>
  );
}

function Row({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between rounded-xl border border-edge bg-ink px-3 py-2.5 text-sm">
      <span className="text-slate-200">{label}</span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 accent-cyan-400"
      />
    </label>
  );
}
