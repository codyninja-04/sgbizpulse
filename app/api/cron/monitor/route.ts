import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';
import { runCompetitorMonitor } from '@/lib/monitor/run';
import { PLAN_LIMITS } from '@/lib/types';
import type { Competitor, Workspace } from '@/lib/types';

export const maxDuration = 300;

// GET /api/cron/monitor — daily monitoring sweep across every workspace.
// Triggered by Vercel Cron. Free plans are skipped on weekdays so they get the
// weekly cadence they pay nothing for; pro and team are checked daily.
export async function GET(request: Request) {
  if (!isAuthorised(request)) {
    return NextResponse.json({ error: 'Unauthorised' }, { status: 401 });
  }

  const supabase = createServiceClient();
  const { data: workspaceRows } = await supabase.from('workspaces').select('*');
  const workspaces = (workspaceRows ?? []) as Workspace[];

  const isMonday = new Date().getDay() === 1;
  let checked = 0;
  let changes = 0;

  for (const workspace of workspaces) {
    const limits = PLAN_LIMITS[workspace.plan];
    // Free plans only run their single weekly pass (on Monday, ahead of the brief).
    if (!limits.dailyMonitoring && !isMonday) continue;

    const { data: competitorRows } = await supabase
      .from('competitors')
      .select('*')
      .eq('workspace_id', workspace.id);
    const competitors = (competitorRows ?? []) as Competitor[];

    for (const competitor of competitors) {
      changes += await runCompetitorMonitor(supabase, competitor, {
        includeNews: limits.newsAlerts,
      });
      checked += 1;
    }
  }

  return NextResponse.json({ ok: true, workspaces: workspaces.length, checked, changes });
}

function isAuthorised(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const header = request.headers.get('authorization');
  return header === `Bearer ${secret}`;
}
