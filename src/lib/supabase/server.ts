import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { getSupabasePublicConfig } from "@/config/public-env";
import type { Database } from "@/lib/supabase/types";

/**
 * Creates a server-side client with the same anon role used by the browser.
 * Running this code on a Next.js server does not make it a privileged backend.
 */
export function createServerSupabaseClient(): SupabaseClient<Database> {
  const { url, anonKey } = getSupabasePublicConfig();

  return createClient<Database>(url, anonKey, {
    auth: {
      autoRefreshToken: false,
      detectSessionInUrl: false,
      persistSession: false,
    },
  });
}
