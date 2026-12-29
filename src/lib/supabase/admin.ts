import { createClient } from "@supabase/supabase-js";

/**
 * Server-only admin Supabase client (uses SUPABASE_SERVICE_ROLE_KEY).
 * NEVER import this module inside any Client Component.
 */
export function createAdminSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    return null;
  }
  return createClient(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
