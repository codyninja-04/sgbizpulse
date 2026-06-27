import type { Significance } from '@/lib/types';

// Single source for how a significance level looks and reads, so the dot, the
// badge and the timeline never drift apart.
export const SIGNIFICANCE_META: Record<
  Significance,
  { label: string; dot: string; text: string; chip: string }
> = {
  high: {
    label: 'High',
    dot: 'bg-signal-high',
    text: 'text-signal-high',
    chip: 'bg-signal-high/15 text-signal-high',
  },
  medium: {
    label: 'Medium',
    dot: 'bg-signal-medium',
    text: 'text-signal-medium',
    chip: 'bg-signal-medium/15 text-signal-medium',
  },
  low: {
    label: 'Low',
    dot: 'bg-signal-low',
    text: 'text-signal-low',
    chip: 'bg-slate-500/15 text-slate-400',
  },
};

export function significanceMeta(s: Significance | null) {
  return SIGNIFICANCE_META[s ?? 'low'];
}
