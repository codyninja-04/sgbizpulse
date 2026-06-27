'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Workspace } from '@/lib/types';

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

export function SettingsForm({ workspace }: { workspace: Workspace }) {
  const router = useRouter();
  const [companyName, setCompanyName] = useState(workspace.own_company_name ?? '');
  const [website, setWebsite] = useState(workspace.own_website ?? '');
  const [industry, setIndustry] = useState(workspace.industry ?? INDUSTRIES[0]);
  const [emailBriefs, setEmailBriefs] = useState(workspace.email_briefs);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    await fetch('/api/workspaces', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        own_company_name: companyName.trim(),
        own_website: website.trim() || null,
        industry,
        email_briefs: emailBriefs,
      }),
    });
    setSaving(false);
    setSaved(true);
    router.refresh();
  }

  return (
    <form onSubmit={save} className="space-y-5 rounded-2xl border border-edge bg-surface p-6">
      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-300">Company name</label>
        <input
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-300">Website</label>
        <input value={website} onChange={(e) => setWebsite(e.target.value)} className={inputClass} />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-300">Industry</label>
        <select
          value={industry}
          onChange={(e) => setIndustry(e.target.value)}
          className={inputClass}
        >
          {INDUSTRIES.map((i) => (
            <option key={i} value={i}>
              {i}
            </option>
          ))}
        </select>
      </div>

      <label className="flex cursor-pointer items-center justify-between rounded-xl border border-edge bg-ink px-3 py-2.5 text-sm">
        <span className="text-slate-200">
          Email me the weekly brief
          <span className="block text-xs text-slate-500">Paid plans only</span>
        </span>
        <input
          type="checkbox"
          checked={emailBriefs}
          onChange={(e) => setEmailBriefs(e.target.checked)}
          className="h-4 w-4 accent-cyan-400"
        />
      </label>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-opportunity px-5 py-2.5 text-sm font-medium text-ink hover:bg-cyan-300 disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save changes'}
        </button>
        {saved && <span className="text-xs text-slate-400">Saved</span>}
      </div>
    </form>
  );
}

const inputClass =
  'w-full rounded-xl border border-edge bg-ink px-3 py-2.5 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-opportunity';
