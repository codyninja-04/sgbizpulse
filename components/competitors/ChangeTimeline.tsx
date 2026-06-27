import type { ChangeWithCompetitor, CompetitorChange } from '@/lib/types';
import { ChangeEntry } from '@/components/competitors/ChangeEntry';

interface ChangeTimelineProps {
  changes: (CompetitorChange | ChangeWithCompetitor)[];
  showCompetitor?: boolean;
  emptyHint?: string;
}

// Vertical feed of detected changes. The left rail gives it the timeline feel
// without dragging in a charting dependency for a straight line.
export function ChangeTimeline({ changes, showCompetitor, emptyHint }: ChangeTimelineProps) {
  if (changes.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-edge bg-surface/40 p-8 text-center">
        <p className="text-sm text-slate-400">{emptyHint ?? 'Nothing detected yet.'}</p>
      </div>
    );
  }

  return (
    <div className="relative space-y-3 pl-5">
      <span className="absolute left-1.5 top-2 bottom-2 w-px bg-edge" aria-hidden />
      {changes.map((change) => (
        <div key={change.id} className="relative">
          <span className="absolute -left-[18px] top-5 h-2 w-2 rounded-full bg-edge ring-4 ring-ink" />
          <ChangeEntry change={change} showCompetitor={showCompetitor} />
        </div>
      ))}
    </div>
  );
}
