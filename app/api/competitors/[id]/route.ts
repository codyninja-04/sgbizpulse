import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getSessionContext } from '@/lib/session';

// PATCH /api/competitors/[id] — update monitoring config or details. RLS keeps
// this scoped to the owner, so we do not re-check the workspace by hand.
export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const session = await getSessionContext();
  if (!session) return NextResponse.json({ error: 'No workspace' }, { status: 401 });

  const body = (await request.json()) as {
    name?: string;
    description?: string | null;
    linkedin_url?: string | null;
    twitter_handle?: string | null;
    monitor_website?: boolean;
    monitor_jobs?: boolean;
    monitor_news?: boolean;
  };

  const supabase = createClient();
  const { data, error } = await supabase
    .from('competitors')
    .update({
      ...(body.name !== undefined && { name: body.name.trim() }),
      ...(body.description !== undefined && { description: body.description?.trim() || null }),
      ...(body.linkedin_url !== undefined && { linkedin_url: body.linkedin_url?.trim() || null }),
      ...(body.twitter_handle !== undefined && {
        twitter_handle: body.twitter_handle?.trim() || null,
      }),
      ...(body.monitor_website !== undefined && { monitor_website: body.monitor_website }),
      ...(body.monitor_jobs !== undefined && { monitor_jobs: body.monitor_jobs }),
      ...(body.monitor_news !== undefined && { monitor_news: body.monitor_news }),
    })
    .eq('id', params.id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ competitor: data });
}

// DELETE /api/competitors/[id] — stop tracking. Changes cascade away with it.
export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  const session = await getSessionContext();
  if (!session) return NextResponse.json({ error: 'No workspace' }, { status: 401 });

  const supabase = createClient();
  const { error } = await supabase.from('competitors').delete().eq('id', params.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
