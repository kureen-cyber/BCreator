"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AppPageShell } from "@/components/app-page-shell";
import { loadProfiles } from "@/lib/showcase-store";
import type { ShowcaseProfile, ShowcaseProject } from "@/lib/showcase-types";

type ProjectRow = ShowcaseProject & {
  creatorName: string;
  creatorHandle: string;
  profileId: string;
};

export default function ExplorePage() {
  const [profiles, setProfiles] = useState<ShowcaseProfile[]>([]);

  useEffect(() => {
    void loadProfiles().then(setProfiles);
  }, []);

  const publicProfiles = useMemo(
    () => profiles.filter((p) => p.isPublic !== false),
    [profiles],
  );
  const privateCount = profiles.length - publicProfiles.length;

  const projects = useMemo(() => {
    const rows: ProjectRow[] = [];
    for (const profile of publicProfiles) {
      for (const project of profile.projects) {
        if (!project.title.trim() && !project.summary.trim()) continue;
        rows.push({
          ...project,
          creatorName: profile.displayName.trim() || "Untitled creator",
          creatorHandle: profile.handle.trim(),
          profileId: profile.id,
        });
      }
    }
    return rows;
  }, [publicProfiles]);

  return (
    <AppPageShell
      title="Explore projects"
      subtitle="Shipped work from cohort creators — open a card to see the build."
    >
      {privateCount > 0 && (
        <p className="mb-4 text-xs text-[var(--bf-steel)]">
          {privateCount} profile{privateCount === 1 ? "" : "s"} opted out of
          public listing.
        </p>
      )}

      {projects.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[color-mix(in_oklab,var(--bf-ink)_20%,transparent)] px-4 py-10 text-center text-sm text-[var(--bf-steel)]">
          No public projects yet. Add titles and summaries on{" "}
          <Link href="/profiles" className="text-[var(--bf-ink)] underline">
            Profiles
          </Link>
          , and keep “Show on public explore” on.
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {projects.map((project) => (
            <li
              key={`${project.profileId}-${project.id}`}
              className="overflow-hidden rounded-2xl border border-[color-mix(in_oklab,var(--bf-ink)_12%,transparent)] bg-white"
            >
              <div className="aspect-[16/10] bg-[color-mix(in_oklab,var(--bf-ink)_4%,var(--bf-paper))]">
                {project.coverDataUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={project.coverDataUrl}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : null}
              </div>
              <div className="p-4">
                <p className="text-xs text-[var(--bf-steel)]">
                  {project.creatorName}
                  {project.creatorHandle ? ` · ${project.creatorHandle}` : ""}
                </p>
                <h2 className="mt-1 font-semibold text-[var(--bf-ink)]">
                  {project.title.trim() || "Untitled project"}
                </h2>
                {project.summary.trim() && (
                  <p className="mt-1 line-clamp-3 text-sm text-[var(--bf-steel)]">
                    {project.summary}
                  </p>
                )}
                {project.link.trim() && (
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-block font-mono text-xs text-[var(--bf-cyan)] hover:underline"
                  >
                    Open link
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </AppPageShell>
  );
}
