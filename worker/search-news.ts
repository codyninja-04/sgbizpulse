// The worker and the web app share one Tavily implementation. This re-export
// keeps the worker's imports reading as a self-contained set of jobs.
export { searchNews } from '@/lib/tavily';
export type { NewsResult } from '@/lib/tavily';
