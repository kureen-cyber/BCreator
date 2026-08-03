import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { getSupabaseEnv, isSupabaseConfigured } from "@/lib/supabase/config";

/** Cookie-free anon client for Route Handlers / seeding. */
export function createPublicClient() {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase is not configured.");
  }
  const { url, anonKey } = getSupabaseEnv();
  return createSupabaseClient(url, anonKey);
}
