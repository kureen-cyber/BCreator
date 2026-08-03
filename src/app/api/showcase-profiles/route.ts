import { NextResponse } from "next/server";
import { getPublicShowcaseProfiles } from "@/lib/showcase-public";

export const dynamic = "force-dynamic";

export async function GET() {
  const { profiles, source } = await getPublicShowcaseProfiles();
  return NextResponse.json({
    count: profiles.length,
    source,
    profiles,
  });
}
