import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/supabase/types';
import type { Competitor, CompetitorChange } from '@/lib/types';
import { checkWebsiteChange } from '@/lib/monitor/website';
import { searchNews } from '@/lib/tavily';
import { analyzeChange } from '@/lib/claude/analyze-change';

type Db = SupabaseClient<Database>;

export interface MonitorOptions {
  // Free plan is website-only; pro and team also get news. Jobs are handled by
  // the Railway worker (LinkedIn needs a real browser), so they are off here.
  includeNews: boolean;
}

/**
 * Run the fetch-based monitors for a single competitor, analyse anything new
 * with Claude, and store the changes. Returns how many were recorded. Shared by
 * the manual trigger, the daily cron and (for news) the Railway worker.
 */
export async function runCompetitorMonitor(
  supabase: Db,
  competitor: Competitor,
  options: MonitorOptions
): Promise<number> {
  const pending: Partial<CompetitorChange>[] = [];
  let newSnapshot: string | null = null;

  if (competitor.monitor_website) {
    const { change, snapshot } = await checkWebsiteChange(competitor);
    if (snapshot) newSnapshot = snapshot;
    if (change) pending.push(change);
  }

  if (options.includeNews && competitor.monitor_news) {
    const articles = await searchNews(`"${competitor.name}" Singapore`, 5);
    const seen = await seenUrls(supabase, competitor.id);
    for (const article of articles) {
      if (seen.has(article.url)) continue;
      pending.push({
        change_type: 'news_mention',
        change_summary: article.title,
        change_detail: {
          excerpt: article.content?.slice(0, 500) ?? '',
          published_date: article.published_date ?? null,
        },
        source_url: article.url,
      });
    }
  }

  // Analyse and persist. We always refresh last_monitored_at, and the website
  // snapshot whenever we computed a new one, even if nothing else changed.
  for (const change of pending) {
    const { significance, analysis } = await analyzeChange(change, competitor);
    change.ai_significance = significance;
    change.ai_analysis = analysis;
  }

  if (pending.length > 0) {
    await supabase.from('competitor_changes').insert(
      pending.map((c) => ({
        competitor_id: competitor.id,
        workspace_id: competitor.workspace_id,
        change_type: c.change_type!,
        change_summary: c.change_summary!,
        change_detail: (c.change_detail ?? null) as Database['public']['Tables']['competitor_changes']['Insert']['change_detail'],
        source_url: c.source_url ?? null,
        ai_significance: c.ai_significance ?? null,
        ai_analysis: c.ai_analysis ?? null,
      }))
    );
  }

  const update: Database['public']['Tables']['competitors']['Update'] = {
    last_monitored_at: new Date().toISOString(),
  };
  if (newSnapshot) update.website_snapshot = newSnapshot;
  await supabase.from('competitors').update(update).eq('id', competitor.id);

  return pending.length;
}

/** Source URLs already recorded for this competitor, to avoid duplicate news. */
async function seenUrls(supabase: Db, competitorId: string): Promise<Set<string>> {
  const { data } = await supabase
    .from('competitor_changes')
    .select('source_url')
    .eq('competitor_id', competitorId)
    .not('source_url', 'is', null)
    .order('detected_at', { ascending: false })
    .limit(200);
  return new Set((data ?? []).map((r) => r.source_url).filter((u): u is string => Boolean(u)));
}
