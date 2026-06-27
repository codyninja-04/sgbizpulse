import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/supabase/types';
import type { Competitor, CompetitorChange, WeeklyBrief, Workspace } from '@/lib/types';
import { generateWeeklyBrief } from '@/lib/claude/generate-brief';
import { renderBriefHtml } from '@/lib/markdown';
import { sendBriefEmail } from '@/lib/email';
import { PLAN_LIMITS } from '@/lib/types';
import { weekRange } from '@/lib/format';

type Db = SupabaseClient<Database>;

export interface BriefResult {
  brief: WeeklyBrief | null;
  changesCovered: number;
  emailed: boolean;
}

/** Monday-to-Sunday window for the week that just ended, as YYYY-MM-DD. */
export function lastWeekWindow(now = new Date()): { start: string; end: string } {
  const end = new Date(now);
  end.setHours(0, 0, 0, 0);
  // Walk back to the most recent Sunday, the close of the reporting week.
  end.setDate(end.getDate() - end.getDay());
  const start = new Date(end);
  start.setDate(start.getDate() - 6);
  const iso = (d: Date) => d.toISOString().slice(0, 10);
  return { start: iso(start), end: iso(end) };
}

/**
 * Generate, store and (where the plan allows) email one workspace's brief.
 * Shared by the manual "generate now" API route and the Monday cron so both
 * paths behave identically. Pass a service-role client when running for a
 * workspace the caller does not own (the cron), or the user client otherwise.
 */
export async function runWeeklyBrief(
  supabase: Db,
  workspace: Workspace,
  ownerEmail: string | null
): Promise<BriefResult> {
  const { start, end } = lastWeekWindow();

  const { data: competitorRows } = await supabase
    .from('competitors')
    .select('*')
    .eq('workspace_id', workspace.id);
  const competitors = (competitorRows ?? []) as Competitor[];

  const { data: changeRows } = await supabase
    .from('competitor_changes')
    .select('*')
    .eq('workspace_id', workspace.id)
    .gte('detected_at', `${start}T00:00:00Z`)
    .lte('detected_at', `${end}T23:59:59Z`)
    .order('detected_at', { ascending: false });
  const changes = (changeRows ?? []) as CompetitorChange[];

  const markdown = await generateWeeklyBrief(workspace, changes, competitors);

  const { data: inserted } = await supabase
    .from('weekly_briefs')
    .insert({
      workspace_id: workspace.id,
      week_start: start,
      week_end: end,
      brief_markdown: markdown,
      changes_covered: changes.length,
    })
    .select()
    .single();

  const brief = (inserted as WeeklyBrief) ?? null;

  // Email delivery is a paid feature, and only when the owner opted in.
  let emailed = false;
  const canEmail = PLAN_LIMITS[workspace.plan].emailDelivery && workspace.email_briefs;
  if (brief && canEmail && ownerEmail) {
    emailed = await sendBriefEmail({
      to: ownerEmail,
      workspaceName: workspace.own_company_name ?? workspace.name,
      weekLabel: weekRange(start, end),
      briefHtml: renderBriefHtml(markdown),
      appUrl: process.env.NEXT_PUBLIC_APP_URL || 'https://sgbizpulse.com',
    });
    if (emailed) {
      await supabase.from('weekly_briefs').update({ was_emailed: true }).eq('id', brief.id);
    }
  }

  return { brief, changesCovered: changes.length, emailed };
}
