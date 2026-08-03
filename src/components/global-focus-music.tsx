"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Music2, Pause, Play, Volume2, VolumeX } from "lucide-react";
import {
  loadAppSettings,
  saveAppSettings,
  type AppSettings,
} from "@/lib/app-settings";
import {
  FOCUS_MUSIC_VOLUME,
  getFocusGenre,
} from "@/lib/focus-music";

type YtPlayer = {
  destroy: () => void;
  playVideo: () => void;
  pauseVideo: () => void;
  mute: () => void;
  unMute: () => void;
  setVolume: (n: number) => void;
  loadVideoById: (opts: string | { videoId: string; startSeconds?: number }) => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  getPlayerState: () => number;
};

type YtNamespace = {
  Player: new (
    el: HTMLElement | string,
    opts: {
      videoId: string;
      width?: string | number;
      height?: string | number;
      playerVars?: Record<string, number | string>;
      events?: {
        onReady?: (e: { target: YtPlayer }) => void;
        onStateChange?: (e: { data: number; target: YtPlayer }) => void;
        onError?: () => void;
      };
    },
  ) => YtPlayer;
  PlayerState: { PLAYING: number; PAUSED: number };
};

declare global {
  interface Window {
    YT?: YtNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiPromise: Promise<void> | null = null;

function loadYouTubeApi() {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.YT?.Player) return Promise.resolve();
  if (apiPromise) return apiPromise;

  apiPromise = new Promise((resolve) => {
    const prior = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prior?.();
      resolve();
    };
    if (!document.getElementById("yt-iframe-api")) {
      const script = document.createElement("script");
      script.id = "yt-iframe-api";
      script.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(script);
    }
  });

  return apiPromise;
}

export function GlobalFocusMusic() {
  const hostRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YtPlayer | null>(null);
  const mutedRef = useRef(false);
  const readyRef = useRef(false);

  const [genreId, setGenreId] = useState("deep-work");
  const [enabled, setEnabled] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [needsGesture, setNeedsGesture] = useState(false);
  const [muted, setMuted] = useState(false);

  const genre = getFocusGenre(genreId);
  mutedRef.current = muted;

  useEffect(() => {
    const settings = loadAppSettings();
    const nextGenre = settings.musicGenreId ?? "deep-work";
    const nextEnabled = settings.musicEnabled !== false;
    setGenreId(nextGenre);
    setEnabled(nextEnabled);

    // Migrate older saves that had musicGenreId: null
    if (!settings.musicGenreId || settings.musicEnabled === undefined) {
      const next = {
        ...settings,
        musicGenreId: nextGenre,
        musicEnabled: nextEnabled,
      };
      saveAppSettings(next);
    }

    function onSettings(event: Event) {
      const detail = (event as CustomEvent<AppSettings>).detail;
      if (!detail) return;
      if (detail.musicGenreId) setGenreId(detail.musicGenreId);
      if (typeof detail.musicEnabled === "boolean") {
        setEnabled(detail.musicEnabled);
      }
    }
    window.addEventListener("banterfolio-settings", onSettings);
    return () => window.removeEventListener("banterfolio-settings", onSettings);
  }, []);

  useEffect(() => {
    if (!enabled) {
      playerRef.current?.pauseVideo();
      setPlaying(false);
      return;
    }

    let cancelled = false;

    void loadYouTubeApi().then(() => {
      if (cancelled || !hostRef.current || !window.YT?.Player) return;

      const genreConfig = getFocusGenre(genreId);
      const videoId = genreConfig.youtubeId;
      const startSeconds = genreConfig.startSeconds ?? 0;

      if (playerRef.current && readyRef.current) {
        playerRef.current.loadVideoById({ videoId, startSeconds });
        playerRef.current.setVolume(FOCUS_MUSIC_VOLUME);
        if (mutedRef.current) playerRef.current.mute();
        else playerRef.current.unMute();
        playerRef.current.playVideo();
        return;
      }

      // YouTube replaces the host node; keep a stable mount point.
      if (!hostRef.current.id) {
        hostRef.current.id = "bf-global-focus-player";
      }

      playerRef.current = new window.YT.Player(hostRef.current.id, {
        videoId,
        width: 160,
        height: 90,
        playerVars: {
          autoplay: 1,
          controls: 0,
          modestbranding: 1,
          rel: 0,
          playsinline: 1,
          loop: 1,
          playlist: videoId,
          start: startSeconds,
        },
        events: {
          onReady: (event) => {
            readyRef.current = true;
            event.target.setVolume(FOCUS_MUSIC_VOLUME);
            if (startSeconds > 0) {
              event.target.seekTo(startSeconds, true);
            }
            if (mutedRef.current) event.target.mute();
            else event.target.unMute();
            event.target.playVideo();
            window.setTimeout(() => {
              const state = event.target.getPlayerState?.();
              if (state === window.YT?.PlayerState.PLAYING) {
                setPlaying(true);
                setNeedsGesture(false);
              } else {
                setNeedsGesture(true);
              }
            }, 1000);
          },
          onStateChange: (event) => {
            setPlaying(event.data === window.YT?.PlayerState.PLAYING);
          },
          onError: () => setNeedsGesture(true),
        },
      });
    });

    return () => {
      cancelled = true;
    };
  }, [enabled, genreId]);

  useEffect(() => {
    const player = playerRef.current;
    if (!player || !readyRef.current) return;
    if (muted) player.mute();
    else {
      player.unMute();
      player.setVolume(FOCUS_MUSIC_VOLUME);
    }
  }, [muted]);

  useEffect(() => {
    if (!needsGesture || !enabled) return;

    function unlock() {
      const player = playerRef.current;
      if (!player) return;
      player.setVolume(FOCUS_MUSIC_VOLUME);
      if (!mutedRef.current) player.unMute();
      player.playVideo();
      setNeedsGesture(false);
      setPlaying(true);
    }

    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, [needsGesture, enabled]);

  function persist(patch: Partial<AppSettings>) {
    const next = { ...loadAppSettings(), ...patch };
    saveAppSettings(next);
    window.dispatchEvent(
      new CustomEvent("banterfolio-settings", { detail: next }),
    );
  }

  function togglePlay() {
    const player = playerRef.current;
    if (!player) {
      setNeedsGesture(true);
      return;
    }
    if (playing) {
      player.pauseVideo();
      setPlaying(false);
    } else {
      player.setVolume(FOCUS_MUSIC_VOLUME);
      if (!muted) player.unMute();
      player.playVideo();
      setPlaying(true);
      setNeedsGesture(false);
    }
  }

  if (!enabled) {
    return (
      <button
        type="button"
        onClick={() => {
          setEnabled(true);
          persist({ musicEnabled: true, musicGenreId: genreId });
        }}
        className="fixed bottom-4 left-4 z-[55] inline-flex items-center gap-2 rounded-full border border-[color-mix(in_oklab,var(--bf-ink)_14%,transparent)] bg-[var(--bf-surface)] px-3 py-2 text-xs text-[var(--bf-ink)] shadow-lg"
      >
        <Music2 className="h-3.5 w-3.5 text-[var(--bf-cyan)]" />
        Enable focus music
      </button>
    );
  }

  return (
    <>
      <div
        className="pointer-events-none fixed bottom-0 left-0 h-[1px] w-[1px] overflow-hidden opacity-0"
        aria-hidden
      >
        <div ref={hostRef} id="bf-global-focus-player" />
      </div>

      <div className="fixed bottom-4 left-4 z-[55] flex max-w-[min(20rem,calc(100vw-5.5rem))] flex-col gap-2">
        {needsGesture && (
          <button
            type="button"
            onClick={togglePlay}
            className="rounded-full bg-[var(--bf-coral)] px-3 py-2 text-left text-xs font-medium text-white shadow-lg"
          >
            Tap to start {genre.label} (low volume)
          </button>
        )}
        <div className="flex items-center gap-2 rounded-full border border-[color-mix(in_oklab,var(--bf-cyan)_40%,transparent)] bg-[var(--bf-surface)] px-2.5 py-1.5 shadow-[0_10px_28px_color-mix(in_oklab,var(--bf-ink)_16%,transparent)]">
          <Music2 className="h-3.5 w-3.5 shrink-0 text-[var(--bf-cyan)]" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] font-semibold text-[var(--bf-ink)]">
              {genre.label}
            </p>
            <p className="truncate text-[10px] text-[var(--bf-steel)]">
              Music start · skip intro · vol {FOCUS_MUSIC_VOLUME}%
            </p>
          </div>
          <button
            type="button"
            onClick={togglePlay}
            className="rounded-full p-1.5 text-[var(--bf-ink)] hover:bg-[color-mix(in_oklab,var(--bf-cyan)_18%,transparent)]"
            aria-label={playing ? "Pause music" : "Play music"}
          >
            {playing ? (
              <Pause className="h-3.5 w-3.5" />
            ) : (
              <Play className="h-3.5 w-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className="rounded-full p-1.5 text-[var(--bf-ink)] hover:bg-[color-mix(in_oklab,var(--bf-cyan)_18%,transparent)]"
            aria-label={muted ? "Unmute" : "Mute"}
          >
            {muted ? (
              <VolumeX className="h-3.5 w-3.5" />
            ) : (
              <Volume2 className="h-3.5 w-3.5" />
            )}
          </button>
          <Link
            href="/settings"
            className="pr-1 text-[10px] text-[var(--bf-steel)] hover:text-[var(--bf-ink)]"
          >
            Genre
          </Link>
        </div>
      </div>
    </>
  );
}
