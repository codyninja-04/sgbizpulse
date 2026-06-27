import { ExternalLink, Newspaper } from 'lucide-react';
import type { ChangeWithCompetitor } from '@/lib/types';
import { significanceMeta } from '@/lib/significance';
import { timeAgo } from '@/lib/format';

// A press or news signal as it appears on the market page. Tighter than a full
// ChangeEntry, since the market view is a scan-and-skim list.
export function MarketSignal({ signal }: { signal: ChangeWithCompetitor }) {
  const meta = significanceMeta(signal.ai_significance);

  return (
    <div className="flex gap-3 rounded-xl border border-edge bg-surface p-4">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ink">
        <Newspaper size={15} className="text-slate-400" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${meta.dot}`} aria-hidden />
          <span className="truncate text-xs text-slate-400">{signal.competitor?.name}</span>
          <span className="ml-auto shrink-0 text-xs text-slate-500">
            {timeAgo(signal.detected_at)}
          </span>
        </div>
        <p className="mt-1.5 text-sm font-medium text-slate-100">{signal.change_summary}</p>
        {signal.ai_analysis && (
          <p className="mt-1 text-sm text-slate-400">{signal.ai_analysis}</p>
        )}
        {signal.source_url && (
          <a
            href={signal.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1 text-xs text-opportunity hover:underline"
          >
            Read article
            <ExternalLink size={12} />
          </a>
        )}
      </div>
    </div>
  );
}
