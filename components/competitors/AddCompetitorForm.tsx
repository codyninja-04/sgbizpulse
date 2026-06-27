'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { PlanLimits } from '@/lib/types';

// Add a competitor to track. The monitoring toggles respect the plan: jobs and
// news are disabled (and explained) on plans that do not include them.
export function AddCompetitorForm({ limits, planName }: { limits: PlanLimits; planName: string }) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [website, setWebsite] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [description, setDescription] = useState('');
  const [monitorWebsite, setMonitorWebsite] = useState(true);
  const [monitorJobs, setMonitorJobs] = useState(limits.jobTracking);
  const [monitorNews, setMonitorNews] = useState(limits.newsAlerts);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const res = await fetch('/api/competitors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: name.trim(),
        website_url: website.trim(),
        linkedin_url: linkedin.trim() || null,
        description: description.trim() || null,
        monitor_website: monitorWebsite,
        monitor_jobs: limits.jobTracking && monitorJobs,
        monitor_news: limits.newsAlerts && monitorNews,
      }),
    });

    if (!res.ok) {
      const { error } = (await res.json().catch(() => ({ error: 'Something went wrong' }))) as {
        error?: string;
      };
      setError(error ?? 'Something went wrong');
      setSubmitting(false);
      return;
    }

    router.push('/competitors');
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-edge bg-surface p-6">
      <Field label="Competitor name">
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Circles.Life"
          className={inputClass}
        />
      </Field>

      <Field label="Website">
        <input
          required
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          placeholder="circles.life"
          className={inputClass}
        />
      </Field>

      <Field label="LinkedIn URL" optional>
        <input
          value={linkedin}
          onChange={(e) => setLinkedin(e.target.value)}
          placeholder="https://linkedin.com/company/..."
          className={inputClass}
        />
      </Field>

      <Field label="Notes" optional>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          placeholder="Why are you watching them?"
          className={`${inputClass} resize-none`}
        />
      </Field>

      <div>
        <p className="mb-2 text-sm font-medium text-slate-300">What to monitor</p>
        <div className="space-y-2">
          <Toggle
            label="Website changes"
            checked={monitorWebsite}
            onChange={setMonitorWebsite}
          />
          <Toggle
            label="Job postings"
            checked={limits.jobTracking && monitorJobs}
            onChange={setMonitorJobs}
            locked={!limits.jobTracking}
            lockedHint={`Pro feature, your ${planName} plan does not include job tracking`}
          />
          <Toggle
            label="News and press"
            checked={limits.newsAlerts && monitorNews}
            onChange={setMonitorNews}
            locked={!limits.newsAlerts}
            lockedHint={`Pro feature, your ${planName} plan does not include news alerts`}
          />
        </div>
      </div>

      {error && <p className="text-sm text-signal-high">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-full bg-opportunity px-4 py-3 text-sm font-medium text-ink hover:bg-cyan-300 disabled:opacity-60"
      >
        {submitting ? 'Adding...' : 'Start tracking'}
      </button>
    </form>
  );
}

const inputClass =
  'w-full rounded-xl border border-edge bg-ink px-3 py-2.5 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-opportunity';

function Field({
  label,
  optional,
  children,
}: {
  label: string;
  optional?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-slate-300">
        {label} {optional && <span className="text-slate-500">(optional)</span>}
      </label>
      {children}
    </div>
  );
}

function Toggle({
  label,
  checked,
  onChange,
  locked,
  lockedHint,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  locked?: boolean;
  lockedHint?: string;
}) {
  return (
    <label
      className={`flex items-center justify-between rounded-xl border border-edge bg-ink px-3 py-2.5 text-sm ${
        locked ? 'opacity-60' : 'cursor-pointer'
      }`}
    >
      <span className="text-slate-200">
        {label}
        {locked && lockedHint && <span className="block text-xs text-slate-500">{lockedHint}</span>}
      </span>
      <input
        type="checkbox"
        checked={checked}
        disabled={locked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 accent-cyan-400"
      />
    </label>
  );
}
