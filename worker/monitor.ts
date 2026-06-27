import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/supabase/types';
import type { Competitor, CompetitorChange, Workspace } from '@/lib/types';
import { PLAN_LIMITS } from '@/lib/types';
import { workerClient } from '@/worker/supabase';
import { scrapeWebsite } from '@/worker/scrape-website';
import { checkLinkedInJobs } from '@/worker/check-linkedin';
import { searchNews } from '@/worker/search-news';
import { analyzeChange } from '@/lib/claude/analyze-change';

type Db = SupabaseClient<Database>;

// Daily monitoring job, run on Railway. This is the heavier, browser-based pass:
// it renders competitor sites with a real browser and checks LinkedIn job
// counts, on top of the Tavily news search the web app also runs.
async function runMonitoringJob(supabase: Db, workspaceId: string, includeNews: boolean) {
  const { data: competitorRows } = await supabase
    .from('competitors')
    .select('*')
    .eq('workspace_id', workspaceId);
  const competitors = (competitorRows ?? []) as Competitor[];

  for (const competitor of competitors) {
    const changes: Partial<CompetitorChange>[] = [];
    const update: Database['public']['Tables']['competitors']['Update'] = {
      last_monitored_at: new Date().toISOString(),
    };

    if (competitor.monitor_website) {
      const { change, snapshot } = await scrapeWebsite(competitor);
      if (snapshot) update.website_snapshot = snapshot;
      if (change) changes.push(change);
    }

    if (competitor.monitor_jobs) {
      const { change, jobCount } = await checkLinkedInJobs(competitor);
      if (jobCount !== null) update.job_count_last = jobCount;
      if (change) changes.push(change);
    }

    if (includeNews && competitor.monitor_news) {
      const articles = await searchNews(`"${competitor.name}" Singapore`, 5);
      const seen = await seenUrls(supabase, competitor.id);
      for (const article of articles) {
        if (seen.has(article.url)) continue;
        changes.push({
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

    for (const change of changes) {
      const { significance, analysis } = await analyzeChange(change, competitor);
      change.ai_significance = significance;
      change.ai_analysis = analysis;
    }

    if (changes.length > 0) {
      await supabase.from('competitor_changes').insert(
        changes.map((c) => ({
          competitor_id: competitor.id,
          workspace_id: workspaceId,
          change_type: c.change_type!,
          change_summary: c.change_summary!,
          change_detail: (c.change_detail ?? null) as Database['public']['Tables']['competitor_changes']['Insert']['change_detail'],
          source_url: c.source_url ?? null,
          ai_significance: c.ai_significance ?? null,
          ai_analysis: c.ai_analysis ?? null,
        }))
      );
    }

    await supabase.from('competitors').update(update).eq('id', competitor.id);
    console.log(`${competitor.name}: ${changes.length} change(s)`);
  }
}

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

// Entry point. Loops every workspace, respecting plan features.
async function main() {
  const supabase = workerClient();
  const { data: workspaceRows } = await supabase.from('workspaces').select('*');
  const workspaces = (workspaceRows ?? []) as Workspace[];

  console.log(`Monitoring ${workspaces.length} workspace(s)`);
  for (const workspace of workspaces) {
    const limits = PLAN_LIMITS[workspace.plan];
    await runMonitoringJob(supabase, workspace.id, limits.newsAlerts);
  }
  console.log('Monitoring run complete');
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Monitoring run failed:', err);
    process.exit(1);
  });
