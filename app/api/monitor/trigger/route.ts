import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getSessionContext } from '@/lib/session';
import { runCompetitorMonitor } from '@/lib/monitor/run';
import { PLAN_LIMITS } from '@/lib/types';
import type { Competitor } from '@/lib/types';

export const maxDuration = 60;

// POST /api/monitor/trigger — run the fetch-based monitors for this workspace
// right now. This is the "check now" button; the heavier daily browser-based
// pass is the Railway worker. News is only included on plans that allow it.
export async function POST() {
  const session = await getSessionContext();
  if (!session) return NextResponse.json({ error: 'No workspace' }, { status: 401 });

  const supabase = createClient();
  const { data } = await supabase
    .from('competitors')
    .select('*')
    .eq('workspace_id', session.workspace.id);
  const competitors = (data ?? []) as Competitor[];

  const includeNews = PLAN_LIMITS[session.workspace.plan].newsAlerts;

  let totalChanges = 0;
  for (const competitor of competitors) {
    totalChanges += await runCompetitorMonitor(supabase, competitor, { includeNews });
  }

  return NextResponse.json({ ok: true, competitorsChecked: competitors.length, changes: totalChanges });
}
