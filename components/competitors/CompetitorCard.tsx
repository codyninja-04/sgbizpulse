import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import type { Competitor } from '@/lib/types';
import { prettyDomain, timeAgo } from '@/lib/format';

interface CompetitorCardProps {
  competitor: Competitor;
  unreadCount: number;
  changeCount: number;
}

export function CompetitorCard({ competitor, unreadCount, changeCount }: CompetitorCardProps) {
  return (
    <Link
      href={`/competitors/${competitor.id}`}
      className="flex items-center justify-between gap-3 rounded-xl border border-edge bg-surface p-4 transition-colors hover:border-slate-500"
    >
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="truncate font-medium text-slate-100">{competitor.name}</h3>
          {unreadCount > 0 && (
            <span className="flex h-2 w-2 shrink-0 rounded-full bg-signal-high" aria-hidden />
          )}
        </div>
        <p className="mt-0.5 truncate text-xs text-slate-500">
          {prettyDomain(competitor.website_url)}
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {competitor.monitor_website && <Tag label="Website" />}
          {competitor.monitor_jobs && <Tag label="Jobs" />}
          {competitor.monitor_news && <Tag label="News" />}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3 text-right">
        <div>
          <p className="text-sm font-semibold text-slate-200 tabular">{changeCount}</p>
          <p className="text-[11px] text-slate-500">changes</p>
          <p className="mt-1 text-[11px] text-slate-500">{timeAgo(competitor.last_monitored_at)}</p>
        </div>
        <ChevronRight size={18} className="text-slate-600" />
      </div>
    </Link>
  );
}

function Tag({ label }: { label: string }) {
  return (
    <span className="rounded-md bg-ink px-1.5 py-0.5 text-[10px] text-slate-400">{label}</span>
  );
}
