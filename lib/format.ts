// Small formatting helpers shared across the dashboard. Kept dependency-free
// so they can be used from both server and client components.

/** "3 hours ago", "2 days ago", "just now" from an ISO timestamp. */
export function timeAgo(iso: string | null): string {
  if (!iso) return 'never';
  const then = new Date(iso).getTime();
  const seconds = Math.floor((Date.now() - then) / 1000);

  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? '' : 's'} ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `${weeks} week${weeks === 1 ? '' : 's'} ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} month${months === 1 ? '' : 's'} ago`;
  return `${Math.floor(days / 365)} year${days < 730 ? '' : 's'} ago`;
}

/** "27 Jun 2026" style short date for a date or timestamp string. */
export function shortDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-SG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/** "23 Jun to 29 Jun" range label used on brief cards. */
export function weekRange(start: string, end: string): string {
  const fmt = (d: string) =>
    new Date(d).toLocaleDateString('en-SG', { day: 'numeric', month: 'short' });
  return `${fmt(start)} to ${fmt(end)}`;
}

/** Strip protocol and trailing slash so URLs read cleanly in the UI. */
export function prettyDomain(url: string): string {
  return url.replace(/^https?:\/\//, '').replace(/\/$/, '');
}
