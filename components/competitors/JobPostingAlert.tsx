import { Briefcase } from 'lucide-react';
import type { CompetitorChange } from '@/lib/types';

// Compact callout for hiring signals. A burst of senior roles is one of the
// clearest tells that a competitor is gearing up to push into a new area.
export function JobPostingAlert({ changes }: { changes: CompetitorChange[] }) {
  const jobChanges = changes.filter(
    (c) => c.change_type === 'new_job_posting' || c.change_type === 'job_removed'
  );
  if (jobChanges.length === 0) return null;

  const added = jobChanges.filter((c) => c.change_type === 'new_job_posting').length;

  return (
    <div className="flex items-center gap-3 rounded-xl border border-edge bg-surface p-4">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-ink">
        <Briefcase size={17} className="text-opportunity" />
      </div>
      <div className="text-sm">
        <p className="font-medium text-slate-100">
          {added > 0 ? `${added} new role${added === 1 ? '' : 's'} posted` : 'Hiring activity'}
        </p>
        <p className="text-slate-400">Recent hiring moves can hint at where they are investing.</p>
      </div>
    </div>
  );
}
