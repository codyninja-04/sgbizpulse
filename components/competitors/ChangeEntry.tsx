'use client';

import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import type { ChangeWithCompetitor, CompetitorChange } from '@/lib/types';
import { CHANGE_TYPE_LABEL } from '@/lib/types';
import { significanceMeta } from '@/lib/significance';
import { timeAgo } from '@/lib/format';
import { createClient } from '@/lib/supabase/client';

interface ChangeEntryProps {
  change: CompetitorChange | ChangeWithCompetitor;
  // Show which competitor this belongs to (dashboard/market feeds), or omit it
  // on a single competitor's own timeline where it would be redundant.
  showCompetitor?: boolean;
}

export function ChangeEntry({ change, showCompetitor = false }: ChangeEntryProps) {
  const [read, setRead] = useState(change.is_read);
  const meta = significanceMeta(change.ai_significance);
  const competitorName =
    'competitor' in change && change.competitor ? change.competitor.name : null;

  async function markRead() {
    if (read) return;
    setRead(true); // optimistic
    const supabase = createClient();
    await supabase.from('competitor_changes').update({ is_read: true }).eq('id', change.id);
  }

  return (
    <article
      className={`relative rounded-xl border p-4 transition-colors ${
        read ? 'border-edge bg-surface/50' : 'border-edge bg-surface'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            {!read && (
              <button
                onClick={markRead}
                title="Mark as read"
                className="relative flex h-2.5 w-2.5 shrink-0"
              >
                <span
                  className={`absolute inline-flex h-full w-full animate-signal rounded-full ${meta.dot}`}
                />
                <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${meta.dot}`} />
              </button>
            )}
            <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${meta.chip}`}>
              {meta.label}
            </span>
            <span className="text-[11px] uppercase tracking-wide text-slate-500">
              {CHANGE_TYPE_LABEL[change.change_type]}
            </span>
            {showCompetitor && competitorName && (
              <span className="text-[11px] text-slate-400">· {competitorName}</span>
            )}
          </div>

          <h3 className="mt-2 text-sm font-medium text-slate-100">{change.change_summary}</h3>

          {change.ai_analysis && (
            <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{change.ai_analysis}</p>
          )}
        </div>

        <time className="shrink-0 text-xs text-slate-500" dateTime={change.detected_at}>
          {timeAgo(change.detected_at)}
        </time>
      </div>

      {change.source_url && (
        <a
          href={change.source_url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={markRead}
          className="mt-3 inline-flex items-center gap-1.5 text-xs text-opportunity hover:underline"
        >
          View source
          <ExternalLink size={12} />
        </a>
      )}
    </article>
  );
}
