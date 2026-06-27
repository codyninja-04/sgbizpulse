import type { ReactNode } from 'react';

interface IntelligenceCardProps {
  label: string;
  value: ReactNode;
  hint?: string;
  accent?: 'default' | 'high' | 'opportunity';
}

// Single stat tile for the dashboard's top row. Accent only when the number
// itself carries urgency, so colour stays meaningful rather than decorative.
export function IntelligenceCard({ label, value, hint, accent = 'default' }: IntelligenceCardProps) {
  const valueColor =
    accent === 'high'
      ? 'text-signal-high'
      : accent === 'opportunity'
        ? 'text-opportunity'
        : 'text-slate-100';

  return (
    <div className="rounded-xl border border-edge bg-surface p-4">
      <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
      <p className={`mt-2 text-2xl font-semibold tabular ${valueColor}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}
