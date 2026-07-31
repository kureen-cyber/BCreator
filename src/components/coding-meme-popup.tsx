"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { CODING_MEMES } from "@/lib/coding-memes";

const INTERVAL_MS = 3 * 60 * 1000; // every 3 minutes
const VISIBLE_MS = 20 * 1000; // stay 20 seconds

export function CodingMemePopup() {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const hideTimerRef = useRef<number | null>(null);

  function pickNextIndex(current: number) {
    let next = Math.floor(Math.random() * CODING_MEMES.length);
    if (next === current) next = (next + 1) % CODING_MEMES.length;
    return next;
  }

  function clearHideTimer() {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }

  function showMeme(nextIndex?: number) {
    setIndex((current) => nextIndex ?? pickNextIndex(current));
    setVisible(true);
    clearHideTimer();
    hideTimerRef.current = window.setTimeout(() => {
      setVisible(false);
      hideTimerRef.current = null;
    }, VISIBLE_MS);
  }

  useEffect(() => {
    const tick = window.setInterval(() => {
      showMeme();
    }, INTERVAL_MS);

    return () => {
      window.clearInterval(tick);
      clearHideTimer();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount-only schedule
  }, []);

  if (!visible) return null;

  const meme = CODING_MEMES[index] ?? CODING_MEMES[0];

  return (
    <aside
      className="bf-meme-pop fixed bottom-4 right-4 z-[60] w-[min(20rem,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border-2 border-[var(--bf-cyan)] bg-[var(--bf-surface)] shadow-[0_16px_40px_color-mix(in_oklab,var(--bf-ink)_22%,transparent)]"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center justify-between bg-[linear-gradient(90deg,var(--bf-cyan),var(--bf-sun),var(--bf-coral))] px-3 py-1.5">
        <p className="font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--bf-ink)]">
          Coding meme · {meme.id}/50
        </p>
        <button
          type="button"
          onClick={() => {
            clearHideTimer();
            setVisible(false);
          }}
          className="rounded p-0.5 text-[var(--bf-ink)]/80 hover:bg-white/30"
          aria-label="Dismiss meme"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="px-3.5 py-3">
        <p className="text-sm font-semibold text-[var(--bf-ink)]">{meme.setup}</p>
        <p className="mt-1.5 text-sm text-[var(--bf-steel)]">{meme.punchline}</p>
        <button
          type="button"
          className="mt-3 text-xs font-medium text-[var(--bf-coral)] hover:underline"
          onClick={() => showMeme()}
        >
          Next meme →
        </button>
      </div>
    </aside>
  );
}
