import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createPublicClient } from "@/lib/supabase/public";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const handle = (searchParams.get("handle") ?? "").trim().toLowerCase();

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ intros: [], demo: true });
  }

  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("partner_intros")
      .select(
        "id, partner_name, company, email, student_handles, message, created_at",
      )
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const rows = data ?? [];
    const intros = handle
      ? rows.filter((row) =>
          String(row.student_handles ?? "")
            .toLowerCase()
            .includes(handle.replace(/^@/, "")),
        )
      : rows;

    return NextResponse.json({ intros, demo: !handle });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to load interest",
      },
      { status: 500 },
    );
  }
}
