import OpenAI from "openai";
import type { SocialPlatform } from "@/lib/platform-types";

export type CaptionRequest = {
  topic: string;
  platform: SocialPlatform;
  brandVoice?: string;
  audience?: string;
  handle?: string;
};

export type CaptionResponse = {
  captions: string[];
  source: "openai" | "template";
};

function templateCaptions(input: CaptionRequest): string[] {
  const voice = input.brandVoice?.trim() || "clear and confident";
  const who = input.audience?.trim() || "builders";
  const topic = input.topic.trim();
  const tag = input.handle?.trim() ? ` ${input.handle.trim()}` : "";

  return [
    `${topic} — built for ${who}. Shipping in public, learning in public.${tag}`,
    `What if ${topic.toLowerCase()} felt inevitable?\n\nWe're making it so — ${voice}, no fluff.${tag}`,
    `Quick take on ${topic}: start small, show proof, invite the cohort in.${tag}`,
  ];
}

export async function generateCaptions(
  input: CaptionRequest,
): Promise<CaptionResponse> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return { captions: templateCaptions(input), source: "template" };
  }

  const openai = new OpenAI({ apiKey });
  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    temperature: 0.8,
    messages: [
      {
        role: "system",
        content:
          "You write short social captions for Banterfolio — a vibe marketing showcase for builder-creators. Return exactly 3 captions as a JSON array of strings. No markdown.",
      },
      {
        role: "user",
        content: JSON.stringify({
          topic: input.topic,
          platform: input.platform,
          brandVoice: input.brandVoice || "proof-first, warm, sharp",
          audience: input.audience || "cohort builders and creators",
          handle: input.handle || "",
        }),
      },
    ],
  });

  const raw = completion.choices[0]?.message?.content?.trim() ?? "[]";
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed) && parsed.every((x) => typeof x === "string")) {
      return { captions: parsed.slice(0, 3), source: "openai" };
    }
  } catch {
    // fall through to templates
  }

  return { captions: templateCaptions(input), source: "template" };
}
