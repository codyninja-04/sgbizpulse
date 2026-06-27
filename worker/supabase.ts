import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/supabase/types';

// The worker runs outside Next, so it builds its own service-role client
// directly rather than importing the cookie-aware server helpers. This bypasses
// RLS, which is intended: the worker writes detected changes for every
// workspace, not on behalf of any single signed-in user.
export function workerClient() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  );
}
