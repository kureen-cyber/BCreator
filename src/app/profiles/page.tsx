import Link from "next/link";
import { AppPageShell } from "@/components/app-page-shell";
import { getPublicShowcaseProfiles } from "@/lib/showcase-public";
import { WEEK_PROJECT_TITLES } from "@/lib/cohort-story";

export const dynamic = "force-dynamic";

export default async function ProfilesPage() {
  const { profiles, source } = await getPublicShowcaseProfiles();
  const publicProfiles = profiles.filter((p) => p.isPublic !== false);

  return (
    <AppPageShell
      title="Cohort roster"
      subtitle="Public profiles from the Hult pilot — three weekly submissions each."
      wide
    >
      <p className="mb-6 text-xs text-[var(--bf-steel)]">
        Showing {publicProfiles.length} creators · source: {source}
        {" · "}
        <Link href="/studio/profiles" className="underline">
          Edit in Studio
        </Link>
      </p>

      {publicProfiles.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[color-mix(in_oklab,var(--bf-ink)_20%,transparent)] px-4 py-10 text-center text-sm text-[var(--bf-steel)]">
          Roster is empty — seed showcase_profiles or check Supabase env on
          Vercel.
        </p>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2">
          {publicProfiles.map((profile) => {
            const shipped = profile.projects.filter(
              (p) => p.title.trim() && (p.link.trim() || p.summary.trim()),
            );
            return (
              <li
                key={profile.id}
                className="overflow-hidden rounded-2xl border border-[color-mix(in_oklab,var(--bf-ink)_12%,transparent)] bg-[var(--bf-surface)]"
              >
                <div className="border-b border-[color-mix(in_oklab,var(--bf-ink)_8%,transparent)] px-4 py-3">
                  <p className="font-[family-name:var(--font-display)] text-lg text-[var(--bf-ink)]">
                    {profile.displayName || "Creator"}
                  </p>
                  <p className="font-mono text-xs text-[var(--bf-cyan)]">
                    {profile.handle || "—"}
                  </p>
                  {profile.tagline ? (
                    <p className="mt-1 text-sm text-[var(--bf-steel)]">
                      {profile.tagline}
                    </p>
                  ) : null}
                </div>
                <ul className="divide-y divide-[color-mix(in_oklab,var(--bf-ink)_8%,transparent)]">
                  {[1, 2, 3].map((week) => {
                    const project =
                      profile.projects[week - 1] ??
                      shipped.find((_, i) => i === week - 1);
                    const title =
                      project?.title?.trim() ||
                      WEEK_PROJECT_TITLES[
                        week as keyof typeof WEEK_PROJECT_TITLES
                      ];
                    const cover = project?.coverDataUrl;
                    const link = project?.link?.trim();
                    return (
                      <li key={week} className="flex gap-3 p-3">
                        <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-[color-mix(in_oklab,var(--bf-ink)_6%,var(--bf-paper))]">
                          {cover ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={cover}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span className="flex h-full items-center justify-center font-mono text-[10px] text-[var(--bf-steel)]">
                              W{week}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--bf-cyan)]">
                            Week {week}
                          </p>
                          <p className="truncate text-sm font-semibold text-[var(--bf-ink)]">
                            {title}
                          </p>
                          {project?.summary ? (
                            <p className="mt-0.5 line-clamp-2 text-xs text-[var(--bf-steel)]">
                              {project.summary}
                            </p>
                          ) : (
                            <p className="mt-0.5 text-xs text-[var(--bf-steel)]">
                              Submission pending
                            </p>
                          )}
                          {link ? (
                            <a
                              href={link}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-1 inline-block font-mono text-[11px] text-[var(--bf-coral)] hover:underline"
                            >
                              Open proof
                            </a>
                          ) : null}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </li>
            );
          })}
        </ul>
      )}
    </AppPageShell>
  );
}
