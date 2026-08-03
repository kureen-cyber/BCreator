import Link from "next/link";
import { AppPageShell } from "@/components/app-page-shell";
import { getPublicShowcaseProfiles } from "@/lib/showcase-public";
import { WEEK_PROJECT_TITLES } from "@/lib/cohort-story";

export const dynamic = "force-dynamic";

export default async function ExplorePage() {
  const { profiles, source } = await getPublicShowcaseProfiles();

  const rows = profiles
    .filter((p) => p.isPublic !== false)
    .flatMap((profile) =>
      profile.projects
        .map((project, index) => ({
          ...project,
          week: index + 1,
          creatorName: profile.displayName.trim() || "Untitled creator",
          creatorHandle: profile.handle.trim(),
          profileId: profile.id,
        }))
        .filter(
          (project) =>
            project.title.trim() &&
            (project.link.trim() || project.summary.trim()),
        ),
    );

  return (
    <AppPageShell
      title="Explore projects"
      subtitle="Three weekly submissions — Project Management, Communication, and Cohort Vibe Marketing."
      wide
    >
      <p className="mb-4 text-xs text-[var(--bf-steel)]">
        {rows.length} shipped cards · {profiles.length} creators · {source}
      </p>

      {rows.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[color-mix(in_oklab,var(--bf-ink)_20%,transparent)] px-4 py-10 text-center text-sm text-[var(--bf-steel)]">
          No public projects yet. Check{" "}
          <Link href="/api/showcase-profiles" className="underline">
            /api/showcase-profiles
          </Link>{" "}
          or reseed Supabase.
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((project) => (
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
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-1 px-4 text-center">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--bf-cyan)]">
                      Week {project.week}
                    </span>
                    <span className="text-xs text-[var(--bf-steel)]">
                      {WEEK_PROJECT_TITLES[
                        project.week as keyof typeof WEEK_PROJECT_TITLES
                      ] ?? project.title}
                    </span>
                  </div>
                )}
              </div>
              <div className="p-4">
                <p className="text-xs text-[var(--bf-steel)]">
                  Week {project.week} · {project.creatorName}
                  {project.creatorHandle ? ` · ${project.creatorHandle}` : ""}
                </p>
                <h2 className="mt-1 font-semibold text-[var(--bf-ink)]">
                  {project.title.trim()}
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
