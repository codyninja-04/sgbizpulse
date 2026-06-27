import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';
import { runWeeklyBrief } from '@/lib/brief-runner';
import type { Workspace } from '@/lib/types';

export const maxDuration = 300;

// GET /api/cron/weekly-brief — Monday morning brief run for every workspace.
// Triggered by Vercel Cron. The owner email is looked up from auth so paid
// plans that opted in get the brief delivered.
export async function GET(request: Request) {
  if (!isAuthorised(request)) {
    return NextResponse.json({ error: 'Unauthorised' }, { status: 401 });
  }

  const supabase = createServiceClient();
  const { data: workspaceRows } = await supabase.from('workspaces').select('*');
  const workspaces = (workspaceRows ?? []) as Workspace[];

  let generated = 0;
  let emailed = 0;

  for (const workspace of workspaces) {
    const { data: userData } = await supabase.auth.admin.getUserById(workspace.owner_id);
    const ownerEmail = userData?.user?.email ?? null;

    const result = await runWeeklyBrief(supabase, workspace, ownerEmail);
    if (result.brief) generated += 1;
    if (result.emailed) emailed += 1;
  }

  return NextResponse.json({ ok: true, workspaces: workspaces.length, generated, emailed });
}

function isAuthorised(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const header = request.headers.get('authorization');
  return header === `Bearer ${secret}`;
}
