import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getSessionContext } from '@/lib/session';
import { runWeeklyBrief } from '@/lib/brief-runner';

export const maxDuration = 60;

// POST /api/brief/generate — generate this workspace's brief on demand, instead
// of waiting for Monday's cron. Uses the user's own client, so RLS applies.
export async function POST() {
  const session = await getSessionContext();
  if (!session) return NextResponse.json({ error: 'No workspace' }, { status: 401 });

  const supabase = createClient();
  const result = await runWeeklyBrief(supabase, session.workspace, session.email);

  if (!result.brief) {
    return NextResponse.json({ error: 'Could not generate brief' }, { status: 500 });
  }
  return NextResponse.json({
    brief: result.brief,
    changesCovered: result.changesCovered,
    emailed: result.emailed,
  });
}
