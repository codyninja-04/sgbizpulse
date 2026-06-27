import { createClient } from '@/lib/supabase/server';
import type {
  ChangeWithCompetitor,
  Competitor,
  CompetitorChange,
  WeeklyBrief,
} from '@/lib/types';

// Read helpers for server components. RLS already scopes every query to the
// signed-in owner, so these stay simple and never take a user id by hand.

export async function getCompetitors(workspaceId: string): Promise<Competitor[]> {
  const supabase = createClient();
  const { data } = await supabase
    .from('competitors')
    .select('*')
    .eq('workspace_id', workspaceId)
    .order('created_at', { ascending: true });
  return (data ?? []) as Competitor[];
}

export async function getCompetitor(id: string): Promise<Competitor | null> {
  const supabase = createClient();
  const { data } = await supabase.from('competitors').select('*').eq('id', id).maybeSingle();
  return (data as Competitor) ?? null;
}

export async function getCompetitorChanges(
  competitorId: string,
  limit = 50
): Promise<CompetitorChange[]> {
  const supabase = createClient();
  const { data } = await supabase
    .from('competitor_changes')
    .select('*')
    .eq('competitor_id', competitorId)
    .order('detected_at', { ascending: false })
    .limit(limit);
  return (data ?? []) as CompetitorChange[];
}

/** Recent changes across every competitor, joined with the competitor name. */
export async function getRecentChanges(
  workspaceId: string,
  limit = 30
): Promise<ChangeWithCompetitor[]> {
  const supabase = createClient();
  const { data } = await supabase
    .from('competitor_changes')
    .select('*, competitor:competitors(id, name, website_url)')
    .eq('workspace_id', workspaceId)
    .order('detected_at', { ascending: false })
    .limit(limit);
  return (data ?? []) as unknown as ChangeWithCompetitor[];
}

export async function getUnreadCount(workspaceId: string): Promise<number> {
  const supabase = createClient();
  const { count } = await supabase
    .from('competitor_changes')
    .select('id', { count: 'exact', head: true })
    .eq('workspace_id', workspaceId)
    .eq('is_read', false);
  return count ?? 0;
}

export async function getLatestBrief(workspaceId: string): Promise<WeeklyBrief | null> {
  const supabase = createClient();
  const { data } = await supabase
    .from('weekly_briefs')
    .select('*')
    .eq('workspace_id', workspaceId)
    .order('generated_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  return (data as WeeklyBrief) ?? null;
}

export async function getBriefs(workspaceId: string): Promise<WeeklyBrief[]> {
  const supabase = createClient();
  const { data } = await supabase
    .from('weekly_briefs')
    .select('*')
    .eq('workspace_id', workspaceId)
    .order('generated_at', { ascending: false });
  return (data ?? []) as WeeklyBrief[];
}

export async function getBrief(id: string): Promise<WeeklyBrief | null> {
  const supabase = createClient();
  const { data } = await supabase.from('weekly_briefs').select('*').eq('id', id).maybeSingle();
  return (data as WeeklyBrief) ?? null;
}

/** Per-competitor totals for the list view: total changes and unread count. */
export async function getChangeCountsByCompetitor(
  workspaceId: string
): Promise<Record<string, { total: number; unread: number }>> {
  const supabase = createClient();
  const { data } = await supabase
    .from('competitor_changes')
    .select('competitor_id, is_read')
    .eq('workspace_id', workspaceId)
    .limit(2000);

  const counts: Record<string, { total: number; unread: number }> = {};
  for (const row of data ?? []) {
    const entry = (counts[row.competitor_id] ??= { total: 0, unread: 0 });
    entry.total += 1;
    if (!row.is_read) entry.unread += 1;
  }
  return counts;
}

/** Press and news mentions only, for the market signals page. */
export async function getNewsMentions(
  workspaceId: string,
  limit = 30
): Promise<ChangeWithCompetitor[]> {
  const supabase = createClient();
  const { data } = await supabase
    .from('competitor_changes')
    .select('*, competitor:competitors(id, name, website_url)')
    .eq('workspace_id', workspaceId)
    .eq('change_type', 'news_mention')
    .order('detected_at', { ascending: false })
    .limit(limit);
  return (data ?? []) as unknown as ChangeWithCompetitor[];
}
