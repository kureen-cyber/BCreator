import { type NextRequest, NextResponse } from "next/server";
import { generateCaptions } from "@/lib/captions/generate";
import { isSocialPlatform } from "@/lib/platform-store";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      topic?: string;
      platform?: string;
      brandVoice?: string;
      audience?: string;
      handle?: string;
    };

    const topic = body.topic?.trim();
    if (!topic) {
      return NextResponse.json(
        { error: "Topic is required." },
        { status: 400 },
      );
    }

    const platform =
      body.platform && isSocialPlatform(body.platform)
        ? body.platform
        : "general";

    const result = await generateCaptions({
      topic,
      platform,
      brandVoice: body.brandVoice,
      audience: body.audience,
      handle: body.handle,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("caption generation failed", error);
    return NextResponse.json(
      { error: "Could not generate captions." },
      { status: 500 },
    );
  }
}
