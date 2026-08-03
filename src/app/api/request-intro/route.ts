import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createPublicClient } from "@/lib/supabase/public";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      partnerName?: string;
      company?: string;
      email?: string;
      studentHandles?: string;
      message?: string;
    };

    const partnerName = body.partnerName?.trim();
    const email = body.email?.trim();
    if (!partnerName || !email) {
      return NextResponse.json(
        { error: "Partner name and email are required." },
        { status: 400 },
      );
    }

    const payload = {
      partner_name: partnerName,
      company: body.company?.trim() ?? "",
      email,
      student_handles: body.studentHandles?.trim() ?? "",
      message: body.message?.trim() ?? "",
    };

    if (isSupabaseConfigured()) {
      const supabase = createPublicClient();
      const { error } = await supabase.from("partner_intros").insert(payload);
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
    }

    const webhook = process.env.INTRO_WEBHOOK_URL;
    if (webhook) {
      await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          at: new Date().toISOString(),
          source: "banterfolio/partners",
        }),
      }).catch(() => null);
    }

    return NextResponse.json({ ok: true, persisted: isSupabaseConfigured() });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Request failed",
      },
      { status: 500 },
    );
  }
}
