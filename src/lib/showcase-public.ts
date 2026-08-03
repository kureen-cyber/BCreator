import { createPublicClient } from "@/lib/supabase/public";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { fromCloudRow } from "@/lib/showcase-cloud";
import { COHORT_SEED_PROFILES } from "@/lib/cohort-seed";
import type { ShowcaseProfile } from "@/lib/showcase-types";

type CloudRow = Parameters<typeof fromCloudRow>[0];

/** Server-safe public roster — prefers Supabase, falls back to compiled seed. */
export async function getPublicShowcaseProfiles(): Promise<{
  profiles: ShowcaseProfile[];
  source: "supabase" | "seed";
}> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = createPublicClient();
      const { data, error } = await supabase
        .from("showcase_profiles")
        .select("*")
        .eq("is_public", true)
        .order("handle", { ascending: true });

      if (!error && data && data.length > 0) {
        return {
          profiles: (data as CloudRow[]).map(fromCloudRow),
          source: "supabase",
        };
      }
    } catch {
      // fall through to seed
    }
  }

  return {
    profiles: COHORT_SEED_PROFILES.filter((p) => p.isPublic !== false),
    source: "seed",
  };
}
