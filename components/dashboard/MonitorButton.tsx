'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { RefreshCw } from 'lucide-react';

// "Check now" trigger. Runs the fetch-based monitors for the workspace and
// refreshes the page so any new changes appear immediately.
export function MonitorButton() {
  const router = useRouter();
  const [running, setRunning] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  async function run() {
    setRunning(true);
    setNote(null);
    try {
      const res = await fetch('/api/monitor/trigger', { method: 'POST' });
      const json = (await res.json()) as { changes?: number; error?: string };
      if (!res.ok) {
        setNote(json.error ?? 'Check failed');
      } else {
        setNote(
          json.changes ? `${json.changes} new change${json.changes === 1 ? '' : 's'}` : 'All quiet'
        );
        router.refresh();
      }
    } catch {
      setNote('Check failed');
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="flex items-center gap-3">
      {note && <span className="text-xs text-slate-400">{note}</span>}
      <button
        onClick={run}
        disabled={running}
        className="inline-flex items-center gap-2 rounded-full border border-edge bg-surface px-4 py-2 text-sm font-medium text-slate-200 hover:border-slate-500 disabled:opacity-60"
      >
        <RefreshCw size={15} className={running ? 'animate-spin' : ''} />
        {running ? 'Checking...' : 'Check now'}
      </button>
    </div>
  );
}
