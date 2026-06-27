'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const INDUSTRIES = [
  'Fintech',
  'F&B',
  'Retail / e-commerce',
  'SaaS / software',
  'Logistics',
  'Healthcare',
  'Professional services',
  'Education',
  'Other',
];

export function WorkspaceSetup() {
  const router = useRouter();
  const [companyName, setCompanyName] = useState('');
  const [website, setWebsite] = useState('');
  const [industry, setIndustry] = useState(INDUSTRIES[0]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const res = await fetch('/api/workspaces', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        own_company_name: companyName.trim(),
        own_website: website.trim() || null,
        industry,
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

    router.push('/competitors/new');
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-edge bg-surface p-6">
      <label className="mb-1.5 block text-sm font-medium text-slate-300">Your company name</label>
      <input
        required
        value={companyName}
        onChange={(e) => setCompanyName(e.target.value)}
        placeholder="e.g. Kopi Labs Pte Ltd"
        className="w-full rounded-xl border border-edge bg-ink px-3 py-2.5 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-opportunity"
      />

      <label className="mb-1.5 mt-5 block text-sm font-medium text-slate-300">
        Your website <span className="text-slate-500">(optional)</span>
      </label>
      <input
        type="url"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        placeholder="https://yourcompany.com"
        className="w-full rounded-xl border border-edge bg-ink px-3 py-2.5 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-opportunity"
      />

      <label className="mb-1.5 mt-5 block text-sm font-medium text-slate-300">Industry</label>
      <select
        value={industry}
        onChange={(e) => setIndustry(e.target.value)}
        className="w-full rounded-xl border border-edge bg-ink px-3 py-2.5 text-sm text-slate-100 outline-none focus:border-opportunity"
      >
        {INDUSTRIES.map((i) => (
          <option key={i} value={i}>
            {i}
          </option>
        ))}
      </select>

      {error && <p className="mt-3 text-sm text-signal-high">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="mt-6 w-full rounded-full bg-opportunity px-4 py-3 text-sm font-medium text-ink hover:bg-cyan-300 disabled:opacity-60"
      >
        {submitting ? 'Creating workspace...' : 'Continue'}
      </button>
    </form>
  );
}
