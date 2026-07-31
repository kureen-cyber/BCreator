"use client";

import { useEffect, useState } from "react";
import { Moon, Music2, Sun } from "lucide-react";
import { AppPageShell } from "@/components/app-page-shell";
import {
  applyTheme,
  DEFAULT_APP_SETTINGS,
  loadAppSettings,
  saveAppSettings,
  type AppSettings,
  type ThemeMode,
} from "@/lib/app-settings";
import { FOCUS_GENRES, getFocusGenre } from "@/lib/focus-music";
import { cn } from "@/lib/utils";

type Tab = "general" | "appearance" | "music";

export default function SettingsPage() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_APP_SETTINGS);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("appearance");

  useEffect(() => {
    setSettings(loadAppSettings());
  }, []);

  function update(patch: Partial<AppSettings>) {
    const next = { ...settings, ...patch };
    setSettings(next);
    saveAppSettings(next);
    setSavedAt(new Date().toLocaleTimeString());
    if (patch.theme) applyTheme(patch.theme);
    window.dispatchEvent(
      new CustomEvent("banterfolio-settings", { detail: next }),
    );
  }

  function setTheme(theme: ThemeMode) {
    update({ theme });
  }

  const activeGenre = getFocusGenre(settings.musicGenreId);

  return (
    <AppPageShell
      title="Settings"
      subtitle="Theme, focus music, and how Banterfolio behaves on this device."
      wide
    >
      <div className="mb-6 flex flex-wrap gap-2">
        {(
          [
            ["appearance", "Appearance"],
            ["music", "Music"],
            ["general", "General"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium transition",
              tab === id
                ? "bg-[var(--bf-coral)] text-white"
                : "bg-[var(--bf-surface)] text-[var(--bf-ink)] ring-1 ring-[color-mix(in_oklab,var(--bf-ink)_12%,transparent)] hover:ring-[var(--bf-cyan)]",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "appearance" && (
        <div className="space-y-6">
          <section className="rounded-2xl border border-[color-mix(in_oklab,var(--bf-cyan)_35%,transparent)] bg-[var(--bf-surface)] p-5">
            <h2 className="font-[family-name:var(--font-display)] text-xl text-[var(--bf-ink)]">
              Light / dark mode
            </h2>
            <p className="mt-1 text-sm text-[var(--bf-steel)]">
              Switch the whole platform between bright porcelain and deep ink.
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setTheme("light")}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border-2 px-4 py-4 text-left transition",
                  settings.theme === "light"
                    ? "border-[var(--bf-cyan)] bg-[color-mix(in_oklab,var(--bf-cyan)_16%,var(--bf-surface))]"
                    : "border-[color-mix(in_oklab,var(--bf-ink)_12%,transparent)]",
                )}
              >
                <Sun className="h-6 w-6 text-[var(--bf-sun)]" />
                <span>
                  <span className="block font-semibold text-[var(--bf-ink)]">
                    Light
                  </span>
                  <span className="text-xs text-[var(--bf-steel)]">
                    Vibrant Proof & Pulse
                  </span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => setTheme("dark")}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border-2 px-4 py-4 text-left transition",
                  settings.theme === "dark"
                    ? "border-[var(--bf-coral)] bg-[color-mix(in_oklab,var(--bf-coral)_16%,var(--bf-surface))]"
                    : "border-[color-mix(in_oklab,var(--bf-ink)_12%,transparent)]",
                )}
              >
                <Moon className="h-6 w-6 text-[var(--bf-cyan)]" />
                <span>
                  <span className="block font-semibold text-[var(--bf-ink)]">
                    Dark
                  </span>
                  <span className="text-xs text-[var(--bf-steel)]">
                    Lock-in night mode
                  </span>
                </span>
              </button>
            </div>
          </section>

          <label className="flex items-start justify-between gap-4 rounded-2xl border border-[color-mix(in_oklab,var(--bf-ink)_12%,transparent)] bg-[var(--bf-surface)] p-5">
            <span>
              <span className="block text-sm font-medium text-[var(--bf-ink)]">
                Coding meme popups
              </span>
              <span className="mt-0.5 block text-xs text-[var(--bf-steel)]">
                Bottom-right corner drops ~50 rotating coding memes.
              </span>
            </span>
            <input
              type="checkbox"
              checked={settings.memePopups}
              onChange={(e) => update({ memePopups: e.target.checked })}
              className="mt-1 h-4 w-4 accent-[var(--bf-coral)]"
            />
          </label>
        </div>
      )}

      {tab === "music" && (
        <div className="space-y-5">
          <section className="rounded-2xl border border-[color-mix(in_oklab,var(--bf-coral)_30%,transparent)] bg-[var(--bf-surface)] p-5">
            <div className="flex items-center gap-2">
              <Music2 className="h-5 w-5 text-[var(--bf-coral)]" />
              <h2 className="font-[family-name:var(--font-display)] text-xl text-[var(--bf-ink)]">
                Focus music
              </h2>
            </div>
            <p className="mt-1 text-sm text-[var(--bf-steel)]">
              Your selected genre plays site-wide at low volume on every page —
              not only here. Change style anytime; playback continues as you
              navigate.
            </p>

            <label className="mt-5 flex items-start justify-between gap-4 rounded-xl border border-[color-mix(in_oklab,var(--bf-ink)_10%,transparent)] px-4 py-3">
              <span>
                <span className="block text-sm font-medium text-[var(--bf-ink)]">
                  Play on site launch
                </span>
                <span className="mt-0.5 block text-xs text-[var(--bf-steel)]">
                  Background focus mix across Dashboard, Profiles, Studio, and
                  more.
                </span>
              </span>
              <input
                type="checkbox"
                checked={settings.musicEnabled !== false}
                onChange={(e) => update({ musicEnabled: e.target.checked })}
                className="mt-1 h-4 w-4 accent-[var(--bf-coral)]"
              />
            </label>

            <div className="mt-5 flex flex-wrap gap-2">
              {FOCUS_GENRES.map((genre) => (
                <button
                  key={genre.id}
                  type="button"
                  onClick={() =>
                    update({ musicGenreId: genre.id, musicEnabled: true })
                  }
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-sm transition",
                    settings.musicGenreId === genre.id
                      ? "bg-[var(--bf-cyan)] font-semibold text-[var(--bf-ink)]"
                      : "bg-[color-mix(in_oklab,var(--bf-ink)_6%,var(--bf-surface))] text-[var(--bf-ink)] hover:bg-[color-mix(in_oklab,var(--bf-sun)_28%,var(--bf-surface))]",
                  )}
                >
                  {genre.label}
                </button>
              ))}
            </div>

            {activeGenre && (
              <p className="mt-5 rounded-xl bg-[color-mix(in_oklab,var(--bf-sun)_18%,var(--bf-surface))] px-4 py-3 text-sm text-[var(--bf-ink)]">
                <strong>{activeGenre.label}</strong> — {activeGenre.blurb}
                <span className="mt-1 block text-xs text-[var(--bf-steel)]">
                  Now playing globally at reduced volume. Use the bottom-left
                  control to pause or mute.
                </span>
              </p>
            )}
          </section>
        </div>
      )}

      {tab === "general" && (
        <div className="space-y-5 rounded-2xl border border-[color-mix(in_oklab,var(--bf-ink)_12%,transparent)] bg-[var(--bf-surface)] p-5">
          <label className="flex items-start justify-between gap-4">
            <span>
              <span className="block text-sm font-medium text-[var(--bf-ink)]">
                Auto-save profile progress
              </span>
              <span className="mt-0.5 block text-xs text-[var(--bf-steel)]">
                Saves drafts shortly after you edit.
              </span>
            </span>
            <input
              type="checkbox"
              checked={settings.autoSave}
              onChange={(e) => update({ autoSave: e.target.checked })}
              className="mt-1 h-4 w-4 accent-[var(--bf-cyan)]"
            />
          </label>

          <label className="flex items-start justify-between gap-4">
            <span>
              <span className="block text-sm font-medium text-[var(--bf-ink)]">
                Show draft badges
              </span>
              <span className="mt-0.5 block text-xs text-[var(--bf-steel)]">
                Marks incomplete profiles in the profiles strip.
              </span>
            </span>
            <input
              type="checkbox"
              checked={settings.showDraftBadges}
              onChange={(e) => update({ showDraftBadges: e.target.checked })}
              className="mt-1 h-4 w-4 accent-[var(--bf-cyan)]"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[var(--bf-steel)]">
              Default contact email
            </span>
            <input
              type="email"
              value={settings.contactEmail}
              onChange={(e) => update({ contactEmail: e.target.value })}
              placeholder="you@startup.dev"
              className="w-full rounded-lg border border-[color-mix(in_oklab,var(--bf-ink)_14%,transparent)] bg-[var(--bf-paper)] px-3 py-2 text-sm outline-none focus:border-[var(--bf-cyan)]"
            />
          </label>
        </div>
      )}

      {savedAt && (
        <p className="mt-4 text-xs text-[var(--bf-steel)]">Saved {savedAt}</p>
      )}
    </AppPageShell>
  );
}
