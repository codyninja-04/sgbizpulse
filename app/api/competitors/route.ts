import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getSessionContext } from '@/lib/session';
import { PLAN_LIMITS } from '@/lib/types';

// GET /api/competitors — list the workspace's tracked competitors.
export async function GET() {
  const session = await getSessionContext();
  if (!session) return NextResponse.json({ error: 'No workspace' }, { status: 401 });

  const supabase = createClient();
  const { data, error } = await supabase
    .from('competitors')
    .select('*')
    .eq('workspace_id', session.workspace.id)
    .order('created_at', { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ competitors: data });
}

// POST /api/competitors — start tracking a competitor, enforcing the plan cap.
export async function POST(request: Request) {
  const session = await getSessionContext();
  if (!session) return NextResponse.json({ error: 'No workspace' }, { status: 401 });

  const body = (await request.json()) as {
    name?: string;
    website_url?: string;
    linkedin_url?: string | null;
    twitter_handle?: string | null;
    description?: string | null;
    monitor_website?: boolean;
    monitor_jobs?: boolean;
    monitor_news?: boolean;
  };

  if (!body.name?.trim() || !body.website_url?.trim()) {
    return NextResponse.json({ error: 'Name and website are required' }, { status: 400 });
  }

  const supabase = createClient();
  const { count } = await supabase
    .from('competitors')
    .select('id', { count: 'exact', head: true })
    .eq('workspace_id', session.workspace.id);

  const limit = PLAN_LIMITS[session.workspace.plan].competitors;
  if ((count ?? 0) >= limit) {
    return NextResponse.json(
      { error: `Your ${session.workspace.plan} plan tracks up to ${limit} competitors. Upgrade to add more.` },
      { status: 403 }
    );
  }

  const { data, error } = await supabase
    .from('competitors')
    .insert({
      workspace_id: session.workspace.id,
      name: body.name.trim(),
      website_url: normaliseUrl(body.website_url.trim()),
      linkedin_url: body.linkedin_url?.trim() || null,
      twitter_handle: body.twitter_handle?.trim() || null,
      description: body.description?.trim() || null,
      monitor_website: body.monitor_website ?? true,
      monitor_jobs: body.monitor_jobs ?? true,
      monitor_news: body.monitor_news ?? true,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ competitor: data });
}

function normaliseUrl(url: string): string {
  if (!/^https?:\/\//i.test(url)) return `https://${url}`;
  return url;
}
