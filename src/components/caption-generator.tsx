"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarPlus, Copy, Sparkles } from "lucide-react";
import {
  createEmptyDraft,
  loadBrandProfile,
  loadDrafts,
  saveDrafts,
  upsertDraft,
} from "@/lib/platform-store";
import {
  PLATFORM_LABELS,
  type SocialPlatform,
} from "@/lib/platform-types";

const PLATFORMS = Object.keys(PLATFORM_LABELS) as SocialPlatform[];

export function CaptionGenerator({ embedded = false }: { embedded?: boolean }) {
  const [topic, setTopic] = useState("");
  const [platform, setPlatform] = useState<SocialPlatform>("general");
  const [captions, setCaptions] = useState<string[]>([]);
  const [source, setSource] = useState<"openai" | "template" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [brandHint, setBrandHint] = useState("");
  const [scheduledNote, setScheduledNote] = useState<string | null>(null);

  useEffect(() => {
    const brand = loadBrandProfile();
    const bits = [brand.displayName, brand.handle, brand.brandVoice]
      .filter(Boolean)
      .join(" · ");
    setBrandHint(bits || "Add brand voice in Studio → Brand for stronger captions");
  }, []);

  async function generate() {
    setBusy(true);
    setError(null);
    setCaptions([]);
    setSource(null);
    setScheduledNote(null);

    try {
      const brand = loadBrandProfile();
      const res = await fetch("/api/captions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          platform,
          brandVoice: brand.brandVoice || brand.tagline,
          audience: brand.primaryAudience,
          handle: brand.handle,
        }),
      });
      const data = (await res.json()) as {
        captions?: string[];
        source?: "openai" | "template";
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || "Request failed");
      setCaptions(data.captions ?? []);
      setSource(data.source ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed");
    } finally {
      setBusy(false);
    }
  }

  async function copy(text: string) {
    await navigator.clipboard.writeText(text);
  }

  function scheduleCaption(caption: string) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(10, 0, 0, 0);

    const draft = createEmptyDraft({
      title: topic.trim().slice(0, 60) || "AI caption",
      body: caption,
      platform,
      status: "scheduled",
      scheduledFor: tomorrow.toISOString(),
    });
    const next = upsertDraft(loadDrafts(), draft);
    saveDrafts(next);
    setScheduledNote(
      `Queued for ${tomorrow.toLocaleString()} — open the scheduler to adjust.`,
    );
  }

  return (
    <div>
      {!embedded && (
        <>
          <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--bf-ink)]">
            AI captions
          </h1>
          <p className="mt-1 text-sm text-[var(--bf-steel)]">
            Uses your brand voice when set. Without{" "}
            <code className="font-mono text-xs">OPENAI_API_KEY</code>, template
            captions still work for demos.
          </p>
        </>
      )}
      {embedded && (
        <p className="mb-6 text-sm text-[var(--bf-steel)]">
          Without <code className="font-mono text-xs">OPENAI_API_KEY</code>,
          demo templates still generate. Schedule any result into the post
          queue.
        </p>
      )}
      <p className="mt-2 text-xs text-[var(--bf-cyan)]">{brandHint}</p>

      <div className="mt-8 flex flex-col gap-4">
        <label>
          <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[var(--bf-steel)]">
            Topic
          </span>
          <textarea
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            rows={3}
            className="w-full rounded-lg border border-[color-mix(in_oklab,var(--bf-ink)_14%,transparent)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--bf-cyan)]"
            placeholder="Launched a circular video intro for cohort creators"
          />
        </label>

        <label>
          <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[var(--bf-steel)]">
            Platform
          </span>
          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value as SocialPlatform)}
            className="w-full max-w-xs rounded-lg border border-[color-mix(in_oklab,var(--bf-ink)_14%,transparent)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--bf-cyan)]"
          >
            {PLATFORMS.map((p) => (
              <option key={p} value={p}>
                {PLATFORM_LABELS[p]}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          disabled={busy || !topic.trim()}
          onClick={() => void generate()}
          className="inline-flex w-fit items-center gap-2 rounded-full bg-[var(--bf-coral)] px-5 py-2.5 text-sm font-medium text-white transition hover:brightness-110 disabled:opacity-40"
        >
          <Sparkles className="h-4 w-4" />
          {busy ? "Generating…" : "Generate captions"}
        </button>

        {error && <p className="text-sm text-[var(--bf-coral)]">{error}</p>}
        {scheduledNote && (
          <p className="text-sm text-[var(--bf-ink)]" role="status">
            {scheduledNote}{" "}
            <Link href="/scheduler" className="underline">
              Open scheduler
            </Link>
          </p>
        )}

        {source && (
          <p className="text-xs text-[var(--bf-steel)]">
            Source: {source === "openai" ? "OpenAI" : "local templates"}
          </p>
        )}

        <div className="grid gap-3">
          {captions.map((caption, index) => (
            <article
              key={`${index}-${caption.slice(0, 24)}`}
              className="rounded-2xl border border-[color-mix(in_oklab,var(--bf-ink)_12%,transparent)] bg-white p-4"
            >
              <p className="whitespace-pre-wrap text-sm text-[var(--bf-ink)]">
                {caption}
              </p>
              <div className="mt-3 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => void copy(caption)}
                  className="inline-flex items-center gap-1.5 text-xs text-[var(--bf-steel)] hover:text-[var(--bf-ink)]"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </button>
                <button
                  type="button"
                  onClick={() => scheduleCaption(caption)}
                  className="inline-flex items-center gap-1.5 text-xs text-[var(--bf-cyan)] hover:text-[var(--bf-ink)]"
                >
                  <CalendarPlus className="h-3.5 w-3.5" />
                  Schedule post
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
