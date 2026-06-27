import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getSessionContext } from '@/lib/session';

// POST /api/workspaces — create the signed-in user's workspace during onboarding.
export async function POST(request: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });

  // One workspace per user for now.
  const { data: existing } = await supabase
    .from('workspaces')
    .select('id')
    .eq('owner_id', user.id)
    .maybeSingle();
  if (existing) return NextResponse.json({ workspace: existing });

  const body = (await request.json()) as {
    own_company_name?: string;
    own_website?: string | null;
    industry?: string;
  };

  if (!body.own_company_name?.trim()) {
    return NextResponse.json({ error: 'Company name is required' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('workspaces')
    .insert({
      owner_id: user.id,
      name: body.own_company_name.trim(),
      own_company_name: body.own_company_name.trim(),
      own_website: body.own_website?.trim() || null,
      industry: body.industry || null,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ workspace: data });
}

// PATCH /api/workspaces — update settings (company, industry, email preference).
export async function PATCH(request: Request) {
  const session = await getSessionContext();
  if (!session) return NextResponse.json({ error: 'No workspace' }, { status: 401 });

  const body = (await request.json()) as {
    own_company_name?: string;
    own_website?: string | null;
    industry?: string | null;
    email_briefs?: boolean;
  };

  const supabase = createClient();
  const { data, error } = await supabase
    .from('workspaces')
    .update({
      ...(body.own_company_name !== undefined && { own_company_name: body.own_company_name.trim() }),
      ...(body.own_website !== undefined && { own_website: body.own_website?.trim() || null }),
      ...(body.industry !== undefined && { industry: body.industry }),
      ...(body.email_briefs !== undefined && { email_briefs: body.email_briefs }),
    })
    .eq('id', session.workspace.id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ workspace: data });
}
