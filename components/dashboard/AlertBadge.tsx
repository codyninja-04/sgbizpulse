// Pulsing unread indicator. Purely visual; the click-to-read behaviour lives on
// the change row, not here, so this stays a dumb presentational dot.
export function AlertBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span className="inline-flex items-center gap-2">
      <span className="relative flex h-2.5 w-2.5">
        <span className="absolute inline-flex h-full w-full animate-signal rounded-full bg-signal-high" />
        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-signal-high" />
      </span>
      <span className="text-sm font-medium text-signal-high tabular">{count} unread</span>
    </span>
  );
}
