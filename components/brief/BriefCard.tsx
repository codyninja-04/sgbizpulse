import Link from 'next/link';
import { ChevronRight, FileText } from 'lucide-react';
import type { WeeklyBrief } from '@/lib/types';
import { weekRange, shortDate } from '@/lib/format';

// Compact row for the brief archive list.
export function BriefCard({ brief }: { brief: WeeklyBrief }) {
  return (
    <Link
      href={`/brief/${brief.id}`}
      className="flex items-center justify-between gap-3 rounded-xl border border-edge bg-surface p-4 transition-colors hover:border-slate-500"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-ink">
          <FileText size={16} className="text-slate-400" />
        </div>
        <div>
          <p className="text-sm font-medium text-slate-100">
            Week of {weekRange(brief.week_start, brief.week_end)}
          </p>
          <p className="text-xs text-slate-500">
            {brief.changes_covered} change{brief.changes_covered === 1 ? '' : 's'} covered ·
            generated {shortDate(brief.generated_at)}
          </p>
        </div>
      </div>
      <ChevronRight size={18} className="text-slate-600" />
    </Link>
  );
}
