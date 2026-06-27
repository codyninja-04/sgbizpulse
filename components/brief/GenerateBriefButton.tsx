'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sparkles } from 'lucide-react';

// Generate this week's brief on demand instead of waiting for Monday's cron.
export function GenerateBriefButton({ label = 'Generate brief' }: { label?: string }) {
  const router = useRouter();
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    setRunning(true);
    setError(null);
    try {
      const res = await fetch('/api/brief/generate', { method: 'POST' });
      const json = (await res.json()) as { brief?: { id: string }; error?: string };
      if (!res.ok || !json.brief) {
        setError(json.error ?? 'Could not generate brief');
        return;
      }
      router.push(`/brief/${json.brief.id}`);
      router.refresh();
    } catch {
      setError('Could not generate brief');
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="flex items-center gap-3">
      {error && <span className="text-xs text-signal-high">{error}</span>}
      <button
        onClick={run}
        disabled={running}
        className="inline-flex items-center gap-2 rounded-full bg-opportunity px-4 py-2 text-sm font-medium text-ink hover:bg-cyan-300 disabled:opacity-60"
      >
        <Sparkles size={15} />
        {running ? 'Writing...' : label}
      </button>
    </div>
  );
}
