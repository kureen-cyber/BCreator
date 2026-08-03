"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FolderPlus,
  Link2,
  Plus,
  Save,
  Trash2,
  Upload,
  UserRound,
  Video,
} from "lucide-react";
import { AppNavMenu } from "@/components/app-nav-menu";
import { BANTERFOLIO } from "@/lib/banterfolio-brand";
import {
  createEmptyProfile,
  loadProfiles,
  profileCompleteness,
  readFileAsDataUrl,
  saveProfiles,
  suggestStatus,
} from "@/lib/showcase-store";
import { MAX_PROFILES, type ShowcaseProfile } from "@/lib/showcase-types";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { cn } from "@/lib/utils";

type SaveState =
  | { kind: "idle" }
  | { kind: "dirty" }
  | { kind: "saving" }
  | { kind: "saved"; at: string }
  | { kind: "error"; message: string };

export function BanterfolioProfiles() {
  const [profiles, setProfiles] = useState<ShowcaseProfile[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>({ kind: "idle" });
  const [cloudSynced, setCloudSynced] = useState(false);
  const videoInputId = useId();
  const profilesRef = useRef(profiles);
  profilesRef.current = profiles;
  const cloudEnabled = isSupabaseConfigured();

  useEffect(() => {
    let cancelled = false;
    void loadProfiles().then((loaded) => {
      if (cancelled) return;
      setProfiles(loaded);
      setActiveId(loaded[0]?.id ?? null);
      setHydrated(true);
      if (loaded.length > 0) {
        setSaveState({
          kind: "saved",
          at: loaded[0]?.updatedAt ?? new Date().toISOString(),
        });
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated || saveState.kind !== "dirty") return;
    const timer = window.setTimeout(() => {
      void commitSave();
    }, 900);
    return () => window.clearTimeout(timer);
    // Auto-save only while dirty; commitSave reads latest via ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profiles, hydrated, saveState.kind]);

  const active = profiles.find((p) => p.id === activeId) ?? null;
  const completeness = active ? profileCompleteness(active) : 0;

  async function commitSave() {
    setSaveState({ kind: "saving" });
    const result = await saveProfiles(profilesRef.current);
    if (result.ok) {
      setCloudSynced(Boolean(result.synced));
      setSaveState({ kind: "saved", at: result.at });
    } else {
      setSaveState({ kind: "error", message: result.error });
    }
  }

  function persist(next: ShowcaseProfile[]) {
    setProfiles(next);
    setSaveState({ kind: "dirty" });
  }

  function addProfile() {
    if (profiles.length >= MAX_PROFILES) return;
    const profile = createEmptyProfile();
    profile.displayName = `Creator ${profiles.length + 1}`;
    persist([...profiles, profile]);
    setActiveId(profile.id);
  }

  function removeProfile(id: string) {
    const next = profiles.filter((p) => p.id !== id);
    persist(next);
    setActiveId((current) => {
      if (current !== id) return current;
      return next[0]?.id ?? null;
    });
  }

  function updateActive(patch: Partial<ShowcaseProfile>) {
    if (!active) return;
    const updatedAt = new Date().toISOString();
    const nextProfile = { ...active, ...patch, updatedAt };
    nextProfile.status = suggestStatus(nextProfile);
    persist(profiles.map((p) => (p.id === active.id ? nextProfile : p)));
  }

  function updateProject(
    projectId: string,
    patch: Partial<ShowcaseProfile["projects"][number]>,
  ) {
    if (!active) return;
    updateActive({
      projects: active.projects.map((project) =>
        project.id === projectId ? { ...project, ...patch } : project,
      ),
    });
  }

  function addProjectCard() {
    if (!active) return;
    updateActive({
      projects: [
        ...active.projects,
        {
          id: crypto.randomUUID(),
          title: "",
          summary: "",
          link: "",
          coverDataUrl: null,
        },
      ],
    });
  }

  function removeProject(projectId: string) {
    if (!active || active.projects.length <= 3) return;
    updateActive({
      projects: active.projects.filter((p) => p.id !== projectId),
    });
  }

  async function onVideoSelected(file: File | null) {
    if (!file || !active) return;
    if (!file.type.startsWith("video/")) return;
    const dataUrl = await readFileAsDataUrl(file);
    updateActive({ videoDataUrl: dataUrl });
  }

  async function onCoverSelected(projectId: string, file: File | null) {
    if (!file || !active) return;
    if (!file.type.startsWith("image/")) return;
    const dataUrl = await readFileAsDataUrl(file);
    updateProject(projectId, { coverDataUrl: dataUrl });
  }

  const saveLabel =
    saveState.kind === "saving"
      ? "Saving…"
      : saveState.kind === "dirty"
        ? "Save progress"
        : saveState.kind === "error"
          ? "Retry save"
          : "Saved";

  return (
    <div className="banterfolio flex h-full min-h-0 flex-col bg-transparent">
      <header className="flex flex-wrap items-center gap-4 border-b border-[color-mix(in_oklab,var(--bf-ink)_12%,transparent)] bg-[color-mix(in_oklab,var(--bf-surface)_85%,transparent)] px-5 py-4 backdrop-blur-md">
        <AppNavMenu />
        <div className="flex min-w-0 items-center gap-3">
          <Image
            src={BANTERFOLIO.logoSrc}
            alt={`${BANTERFOLIO.name} mark`}
            width={168}
            height={40}
            className="h-9 w-auto object-contain"
            priority
          />
          <div className="min-w-0">
            <p className="font-[family-name:var(--font-display)] text-lg tracking-tight text-[var(--bf-ink)]">
              {BANTERFOLIO.name}
            </p>
            <p className="truncate text-xs text-[var(--bf-steel)]">
              {BANTERFOLIO.tagline}
            </p>
          </div>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-3">
          <p className="text-xs text-[var(--bf-steel)]">
            {profiles.length} / {MAX_PROFILES} profiles
          </p>
          <button
            type="button"
            disabled={
              !hydrated || saveState.kind === "saving" || profiles.length === 0
            }
            onClick={() => void commitSave()}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm transition disabled:opacity-40",
              saveState.kind === "dirty" || saveState.kind === "error"
                ? "bg-[var(--bf-coral)] text-white hover:brightness-110"
                : "border border-[color-mix(in_oklab,var(--bf-ink)_14%,transparent)] bg-[var(--bf-surface)] text-[var(--bf-ink)]",
            )}
          >
            <Save className="h-4 w-4" />
            {saveLabel}
          </button>
          <Link
            href="/login"
            className="rounded-full bg-[var(--bf-ink)] px-3.5 py-1.5 text-sm text-white transition hover:bg-[color-mix(in_oklab,var(--bf-ink)_88%,var(--bf-cyan))]"
          >
            Studio
          </Link>
        </div>
      </header>

      {(saveState.kind === "saved" ||
        saveState.kind === "dirty" ||
        saveState.kind === "error") && (
        <div
          className={cn(
            "border-b px-5 py-2 text-xs",
            saveState.kind === "error"
              ? "border-[color-mix(in_oklab,var(--bf-coral)_30%,transparent)] bg-[color-mix(in_oklab,var(--bf-coral)_10%,white)] text-[var(--bf-coral)]"
              : "border-[color-mix(in_oklab,var(--bf-ink)_8%,transparent)] text-[var(--bf-steel)]",
          )}
          role="status"
        >
          {saveState.kind === "dirty" &&
            "Unsaved changes — auto-saves shortly, or click Save progress."}
          {saveState.kind === "saved" &&
            (cloudSynced
              ? `Synced to cloud ${new Date(saveState.at).toLocaleTimeString()} — visible on phone and other browsers.`
              : cloudEnabled
                ? `Saved ${new Date(saveState.at).toLocaleTimeString()}.`
                : `Saved on this device only ${new Date(saveState.at).toLocaleTimeString()}. Cloud sync needs Supabase env on Vercel to show on mobile.`)}
          {saveState.kind === "error" && saveState.message}
        </div>
      )}

      {!cloudEnabled && hydrated && (
        <div className="border-b border-[color-mix(in_oklab,var(--bf-sun)_40%,transparent)] bg-[color-mix(in_oklab,var(--bf-sun)_14%,var(--bf-surface))] px-5 py-2 text-xs text-[var(--bf-ink)]">
          Profiles are stored in this browser. A profile created on desktop will
          not appear on mobile until cloud sync is enabled (Supabase keys on
          Vercel + run the showcase_profiles SQL).
        </div>
      )}

      <div className="border-b border-[color-mix(in_oklab,var(--bf-ink)_10%,transparent)] px-5 py-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--bf-steel)]">
            Profiles
          </h2>
          <button
            type="button"
            onClick={addProfile}
            disabled={profiles.length >= MAX_PROFILES}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--bf-coral)] text-white transition hover:brightness-110 disabled:opacity-40"
            aria-label="Add profile"
            title="Add profile"
          >
            <Plus className="h-5 w-5" />
          </button>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {profiles.length === 0 && (
            <button
              type="button"
              onClick={addProfile}
              className="flex items-center gap-2 rounded-full border border-dashed border-[color-mix(in_oklab,var(--bf-ink)_22%,transparent)] px-4 py-2 text-sm text-[var(--bf-steel)] transition hover:border-[var(--bf-cyan)] hover:text-[var(--bf-ink)]"
            >
              <UserRound className="h-4 w-4" />
              Add the first creator profile
            </button>
          )}
          {profiles.map((profile) => {
            const selected = profile.id === activeId;
            return (
              <button
                key={profile.id}
                type="button"
                onClick={() => setActiveId(profile.id)}
                className={cn(
                  "shrink-0 rounded-full px-3.5 py-1.5 text-sm transition",
                  selected
                    ? "bg-[var(--bf-cyan)] text-[var(--bf-ink)]"
                    : "bg-[color-mix(in_oklab,var(--bf-ink)_6%,transparent)] text-[var(--bf-ink)] hover:bg-[color-mix(in_oklab,var(--bf-cyan)_28%,transparent)]",
                )}
              >
                {profile.displayName.trim() || "Untitled"}
                {profile.isPublic === false && (
                  <span className="ml-1.5 text-[10px] uppercase tracking-wider opacity-70">
                    private
                  </span>
                )}
                {profile.status === "draft" && (
                  <span className="ml-1.5 text-[10px] uppercase tracking-wider opacity-70">
                    draft
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {!active ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--bf-cyan)_22%,transparent)] text-[var(--bf-ink)]">
            <Plus className="h-7 w-7" />
          </div>
          <p className="font-[family-name:var(--font-display)] text-xl text-[var(--bf-ink)]">
            Start a Banterfolio
          </p>
          <p className="max-w-sm text-sm text-[var(--bf-steel)]">
            Tap + to add a creator. Save progress anytime — drafts stay on this
            device until you finish.
          </p>
        </div>
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <span
              className={cn(
                "rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider",
                active.status === "ready"
                  ? "bg-[color-mix(in_oklab,var(--bf-cyan)_22%,transparent)] text-[var(--bf-ink)]"
                  : "bg-[color-mix(in_oklab,var(--bf-ink)_8%,transparent)] text-[var(--bf-steel)]",
              )}
            >
              {active.status === "ready" ? "Ready" : "Draft in progress"} ·{" "}
              {completeness}%
            </span>
            <button
              type="button"
              onClick={() => void commitSave()}
              disabled={saveState.kind === "saving"}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[color-mix(in_oklab,var(--bf-ink)_14%,transparent)] bg-[var(--bf-surface)] px-3 py-1.5 text-sm text-[var(--bf-ink)] transition hover:border-[var(--bf-cyan)] disabled:opacity-40"
            >
              <Save className="h-4 w-4 text-[var(--bf-cyan)]" />
              Save progress
            </button>
          </div>

          <div className="mb-5 flex flex-wrap items-end gap-3">
            <label className="min-w-[180px] flex-1">
              <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[var(--bf-steel)]">
                Display name
              </span>
              <input
                value={active.displayName}
                onChange={(e) => updateActive({ displayName: e.target.value })}
                className="w-full rounded-lg border border-[color-mix(in_oklab,var(--bf-ink)_14%,transparent)] bg-[var(--bf-surface)] px-3 py-2 text-sm text-[var(--bf-ink)] outline-none focus:border-[var(--bf-cyan)]"
                placeholder="Ada Lovelace"
              />
            </label>
            <label className="min-w-[140px] flex-1">
              <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[var(--bf-steel)]">
                Handle
              </span>
              <input
                value={active.handle}
                onChange={(e) => updateActive({ handle: e.target.value })}
                className="w-full rounded-lg border border-[color-mix(in_oklab,var(--bf-ink)_14%,transparent)] bg-[var(--bf-surface)] px-3 py-2 font-[family-name:var(--font-mono)] text-sm text-[var(--bf-ink)] outline-none focus:border-[var(--bf-cyan)]"
                placeholder="@handle"
              />
            </label>
            <label className="min-w-[220px] flex-[1.4]">
              <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[var(--bf-steel)]">
                Tagline
              </span>
              <input
                value={active.tagline}
                onChange={(e) => updateActive({ tagline: e.target.value })}
                className="w-full rounded-lg border border-[color-mix(in_oklab,var(--bf-ink)_14%,transparent)] bg-[var(--bf-surface)] px-3 py-2 text-sm text-[var(--bf-ink)] outline-none focus:border-[var(--bf-cyan)]"
                placeholder="Ships tools that feel inevitable"
              />
            </label>
            <button
              type="button"
              onClick={() => removeProfile(active.id)}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-[var(--bf-coral)] transition hover:bg-[color-mix(in_oklab,var(--bf-coral)_12%,transparent)]"
            >
              <Trash2 className="h-4 w-4" />
              Remove
            </button>
          </div>

          <label className="mb-5 flex cursor-pointer items-start gap-3 rounded-2xl border border-[color-mix(in_oklab,var(--bf-ink)_12%,transparent)] bg-[var(--bf-surface)] px-4 py-3">
            <input
              type="checkbox"
              checked={active.isPublic !== false}
              onChange={(e) => updateActive({ isPublic: e.target.checked })}
              className="mt-1 h-4 w-4 accent-[var(--bf-cyan)]"
            />
            <span>
              <span className="block text-sm font-medium text-[var(--bf-ink)]">
                Show on public explore &amp; partner lists
              </span>
              <span className="mt-0.5 block text-xs text-[var(--bf-steel)]">
                Uncheck to opt out — your profile stays editable here but is
                hidden from Explore, Contact, and Partners.
              </span>
            </span>
          </label>

          <div className="grid gap-6 lg:grid-cols-[minmax(240px,320px)_minmax(0,1fr)]">
            <section className="flex flex-col items-center gap-4">
              <div className="relative aspect-square w-full max-w-[300px] overflow-hidden rounded-full border border-[color-mix(in_oklab,var(--bf-ink)_12%,transparent)] bg-[color-mix(in_oklab,var(--bf-cyan)_10%,white)] shadow-[inset_0_0_0_1px_rgba(11,31,42,0.04)]">
                {active.videoDataUrl ? (
                  <video
                    src={active.videoDataUrl}
                    className="h-full w-full object-cover"
                    controls
                    playsInline
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center">
                    <Video className="h-8 w-8 text-[var(--bf-cyan)]" />
                    <p className="text-sm font-medium text-[var(--bf-ink)]">
                      Video introduction
                    </p>
                    <p className="text-xs text-[var(--bf-steel)]">
                      Circular card — upload a short intro clip
                    </p>
                  </div>
                )}
              </div>
              <label
                htmlFor={videoInputId}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[var(--bf-ink)] px-4 py-2 text-sm text-white transition hover:bg-[color-mix(in_oklab,var(--bf-ink)_88%,var(--bf-cyan))]"
              >
                <Upload className="h-4 w-4" />
                {active.videoDataUrl ? "Replace video" : "Upload video"}
              </label>
              <input
                id={videoInputId}
                type="file"
                accept="video/*"
                className="sr-only"
                onChange={(e) => {
                  void onVideoSelected(e.target.files?.[0] ?? null);
                  e.target.value = "";
                }}
              />
            </section>

            <section>
              <div className="mb-3 flex items-center justify-between gap-2">
                <h3 className="font-[family-name:var(--font-display)] text-lg text-[var(--bf-ink)]">
                  Projects
                </h3>
                <button
                  type="button"
                  onClick={addProjectCard}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[color-mix(in_oklab,var(--bf-ink)_14%,transparent)] bg-[var(--bf-surface)] px-3 py-1.5 text-sm text-[var(--bf-ink)] transition hover:border-[var(--bf-cyan)]"
                >
                  <FolderPlus className="h-4 w-4 text-[var(--bf-cyan)]" />
                  Add card
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {active.projects.map((project, index) => (
                  <article
                    key={project.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-[color-mix(in_oklab,var(--bf-ink)_12%,transparent)] bg-[var(--bf-surface)]"
                  >
                    <label className="relative flex aspect-[16/10] cursor-pointer items-center justify-center bg-[color-mix(in_oklab,var(--bf-ink)_4%,var(--bf-paper))]">
                      {project.coverDataUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={project.coverDataUrl}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="flex flex-col items-center gap-1 text-[var(--bf-steel)]">
                          <Upload className="h-5 w-5" />
                          <span className="text-xs">Cover image</span>
                        </span>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(e) => {
                          void onCoverSelected(
                            project.id,
                            e.target.files?.[0] ?? null,
                          );
                          e.target.value = "";
                        }}
                      />
                    </label>
                    <div className="flex flex-1 flex-col gap-2 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[var(--bf-steel)]">
                          Project {index + 1}
                        </span>
                        {active.projects.length > 3 && (
                          <button
                            type="button"
                            onClick={() => removeProject(project.id)}
                            className="rounded p-1 text-[var(--bf-steel)] hover:bg-[color-mix(in_oklab,var(--bf-coral)_12%,transparent)] hover:text-[var(--bf-coral)]"
                            aria-label="Remove project card"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                      <input
                        value={project.title}
                        onChange={(e) =>
                          updateProject(project.id, { title: e.target.value })
                        }
                        placeholder="Project title"
                        className="w-full border-0 bg-transparent text-sm font-semibold text-[var(--bf-ink)] outline-none placeholder:text-[var(--bf-steel)]"
                      />
                      <textarea
                        value={project.summary}
                        onChange={(e) =>
                          updateProject(project.id, {
                            summary: e.target.value,
                          })
                        }
                        placeholder="What you built and why it matters"
                        rows={3}
                        className="w-full resize-none border-0 bg-transparent text-sm text-[var(--bf-steel)] outline-none placeholder:text-[color-mix(in_oklab,var(--bf-steel)_70%,transparent)]"
                      />
                      <div className="mt-auto flex items-center gap-1.5 border-t border-[color-mix(in_oklab,var(--bf-ink)_8%,transparent)] pt-2">
                        <Link2 className="h-3.5 w-3.5 shrink-0 text-[var(--bf-cyan)]" />
                        <input
                          value={project.link}
                          onChange={(e) =>
                            updateProject(project.id, { link: e.target.value })
                          }
                          placeholder="https://deploy…"
                          className="w-full border-0 bg-transparent font-[family-name:var(--font-mono)] text-xs text-[var(--bf-ink)] outline-none placeholder:text-[var(--bf-steel)]"
                        />
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
