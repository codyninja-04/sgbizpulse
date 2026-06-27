import { createClient } from '@/lib/supabase/server';
import type { Workspace } from '@/lib/types';

export interface SessionContext {
  userId: string;
  email: string | null;
  workspace: Workspace;
}

/**
 * Resolve the signed-in user together with their workspace.
 *
 * One workspace per user for now (the owner_id is unique in practice), so we
 * take the earliest one. Returns null at each stage the caller needs to branch
 * on: not signed in, or signed in but not yet onboarded into a workspace.
 */
export async function getSessionContext(): Promise<SessionContext | null> {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: workspace } = await supabase
    .from('workspaces')
    .select('*')
    .eq('owner_id', user.id)
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle();

  if (!workspace) return null;

  return {
    userId: user.id,
    email: user.email ?? null,
    workspace: workspace as Workspace,
  };
}
