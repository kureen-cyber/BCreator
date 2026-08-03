import { NextResponse } from "next/server";
import { COHORT_SEED_PROFILES } from "@/lib/cohort-seed";
import { toCloudRow } from "@/lib/showcase-cloud";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createPublicClient } from "@/lib/supabase/public";

export async function POST() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 },
    );
  }

  try {
    const supabase = createPublicClient();
    const rows = COHORT_SEED_PROFILES.map(toCloudRow);
    const { error } = await supabase
      .from("showcase_profiles")
      .upsert(rows, { onConflict: "id" });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      ok: true,
      seeded: rows.length,
      handles: COHORT_SEED_PROFILES.map((p) => p.handle),
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Seed failed",
      },
      { status: 500 },
    );
  }
}
