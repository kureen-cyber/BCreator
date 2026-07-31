"use client";

import { useEffect, useId, useState } from "react";
import { FolderPlus, Link2, Trash2, Upload, Video } from "lucide-react";
import {
  loadBrandProfile,
  readFileAsDataUrl,
  saveBrandProfile,
} from "@/lib/platform-store";
import type { BrandProfile } from "@/lib/platform-types";

export function BrandProfileForm() {
  const [profile, setProfile] = useState<BrandProfile | null>(null);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const videoInputId = useId();

  useEffect(() => {
    setProfile(loadBrandProfile());
  }, []);

  function persist(next: BrandProfile) {
    const updated = { ...next, updatedAt: new Date().toISOString() };
    setProfile(updated);
    saveBrandProfile(updated);
    setSavedAt(new Date().toLocaleTimeString());
  }

  if (!profile) {
    return (
      <p className="text-sm text-[var(--bf-steel)]">Loading brand profile…</p>
    );
  }

  function update(patch: Partial<BrandProfile>) {
    persist({ ...profile!, ...patch });
  }

  function updateProject(
    projectId: string,
    patch: Partial<BrandProfile["projects"][number]>,
  ) {
    update({
      projects: profile!.projects.map((p) =>
        p.id === projectId ? { ...p, ...patch } : p,
      ),
    });
  }

  async function onVideoSelected(file: File | null) {
    if (!file) return;
    if (!file.type.startsWith("video/")) return;
    const dataUrl = await readFileAsDataUrl(file);
    update({ videoDataUrl: dataUrl });
  }

  async function onCoverSelected(projectId: string, file: File | null) {
    if (!file) return;
    if (!file.type.startsWith("image/")) return;
    const dataUrl = await readFileAsDataUrl(file);
    updateProject(projectId, { coverDataUrl: dataUrl });
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--bf-ink)]">
            Brand profile
          </h1>
          <p className="mt-1 text-sm text-[var(--bf-steel)]">
            Voice and proof that feed captions and the public showcase.
          </p>
        </div>
        {savedAt && (
          <p className="text-xs text-[var(--bf-steel)]">Saved {savedAt}</p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[var(--bf-steel)]">
            Display name
          </span>
          <input
            value={profile.displayName}
            onChange={(e) => update({ displayName: e.target.value })}
            className="w-full rounded-lg border border-[color-mix(in_oklab,var(--bf-ink)_14%,transparent)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--bf-cyan)]"
            placeholder="Ada Lovelace"
          />
        </label>
        <label>
          <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[var(--bf-steel)]">
            Handle
          </span>
          <input
            value={profile.handle}
            onChange={(e) => update({ handle: e.target.value })}
            className="w-full rounded-lg border border-[color-mix(in_oklab,var(--bf-ink)_14%,transparent)] bg-white px-3 py-2 font-[family-name:var(--font-mono)] text-sm outline-none focus:border-[var(--bf-cyan)]"
            placeholder="@handle"
          />
        </label>
        <label className="sm:col-span-2">
          <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[var(--bf-steel)]">
            Tagline
          </span>
          <input
            value={profile.tagline}
            onChange={(e) => update({ tagline: e.target.value })}
            className="w-full rounded-lg border border-[color-mix(in_oklab,var(--bf-ink)_14%,transparent)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--bf-cyan)]"
            placeholder="Ships tools that feel inevitable"
          />
        </label>
        <label>
          <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[var(--bf-steel)]">
            Brand voice
          </span>
          <textarea
            value={profile.brandVoice}
            onChange={(e) => update({ brandVoice: e.target.value })}
            rows={3}
            className="w-full rounded-lg border border-[color-mix(in_oklab,var(--bf-ink)_14%,transparent)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--bf-cyan)]"
            placeholder="Warm, proof-first, lightly witty"
          />
        </label>
        <label>
          <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[var(--bf-steel)]">
            Primary audience
          </span>
          <textarea
            value={profile.primaryAudience}
            onChange={(e) => update({ primaryAudience: e.target.value })}
            rows={3}
            className="w-full rounded-lg border border-[color-mix(in_oklab,var(--bf-ink)_14%,transparent)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--bf-cyan)]"
            placeholder="Cohort builders shipping AI products"
          />
        </label>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(220px,280px)_minmax(0,1fr)]">
        <section className="flex flex-col items-center gap-3">
          <div className="relative aspect-square w-full overflow-hidden rounded-full border border-[color-mix(in_oklab,var(--bf-ink)_12%,transparent)] bg-[color-mix(in_oklab,var(--bf-cyan)_10%,white)]">
            {profile.videoDataUrl ? (
              <video
                src={profile.videoDataUrl}
                className="h-full w-full object-cover"
                controls
                playsInline
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-2 px-4 text-center">
                <Video className="h-7 w-7 text-[var(--bf-cyan)]" />
                <p className="text-sm text-[var(--bf-ink)]">Video intro</p>
              </div>
            )}
          </div>
          <label
            htmlFor={videoInputId}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[var(--bf-ink)] px-4 py-2 text-sm text-white"
          >
            <Upload className="h-4 w-4" />
            Upload video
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
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-[family-name:var(--font-display)] text-lg text-[var(--bf-ink)]">
              Project cards
            </h2>
            <button
              type="button"
              onClick={() =>
                update({
                  projects: [
                    ...profile.projects,
                    {
                      id: crypto.randomUUID(),
                      title: "",
                      summary: "",
                      link: "",
                      coverDataUrl: null,
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-[color-mix(in_oklab,var(--bf-ink)_14%,transparent)] bg-white px-3 py-1.5 text-sm"
            >
              <FolderPlus className="h-4 w-4 text-[var(--bf-cyan)]" />
              Add
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {profile.projects.map((project, index) => (
              <article
                key={project.id}
                className="overflow-hidden rounded-2xl border border-[color-mix(in_oklab,var(--bf-ink)_12%,transparent)] bg-white"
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
                      <span className="text-xs">Cover</span>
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
                <div className="flex flex-col gap-2 p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--bf-steel)]">
                      Project {index + 1}
                    </span>
                    {profile.projects.length > 3 && (
                      <button
                        type="button"
                        onClick={() =>
                          update({
                            projects: profile.projects.filter(
                              (p) => p.id !== project.id,
                            ),
                          })
                        }
                        className="rounded p-1 text-[var(--bf-steel)] hover:text-[var(--bf-coral)]"
                        aria-label="Remove project"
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
                    placeholder="Title"
                    className="w-full bg-transparent text-sm font-semibold outline-none"
                  />
                  <textarea
                    value={project.summary}
                    onChange={(e) =>
                      updateProject(project.id, { summary: e.target.value })
                    }
                    placeholder="What you shipped"
                    rows={2}
                    className="w-full resize-none bg-transparent text-sm text-[var(--bf-steel)] outline-none"
                  />
                  <div className="flex items-center gap-1.5 border-t border-[color-mix(in_oklab,var(--bf-ink)_8%,transparent)] pt-2">
                    <Link2 className="h-3.5 w-3.5 text-[var(--bf-cyan)]" />
                    <input
                      value={project.link}
                      onChange={(e) =>
                        updateProject(project.id, { link: e.target.value })
                      }
                      placeholder="https://"
                      className="w-full bg-transparent font-mono text-xs outline-none"
                    />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
