import Link from "next/link";
import { AppPageShell } from "@/components/app-page-shell";
import { PartnersIntroForm } from "@/components/partners-intro-form";
import { PmStatusStrip } from "@/components/pm-status-strip";
import { getPublicShowcaseProfiles } from "@/lib/showcase-public";

export const dynamic = "force-dynamic";

export default async function PartnersPage() {
  const { profiles } = await getPublicShowcaseProfiles();
  const handles = profiles
    .filter((p) => p.isPublic !== false && p.handle.trim())
    .map((p) => p.handle)
    .sort();

  return (
    <AppPageShell
      title="Partners"
      subtitle="Hire from the Banterfolio cohort — inspect GitHub-visible proof, then request an intro."
      wide
    >
      <PmStatusStrip />

      <section className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <div className="space-y-6">
          <div className="rounded-2xl border border-[color-mix(in_oklab,var(--bf-cyan)_35%,transparent)] bg-[var(--bf-surface)] p-5">
            <h2 className="font-[family-name:var(--font-display)] text-xl text-[var(--bf-ink)]">
              How to hire
            </h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-[var(--bf-steel)]">
              <li>
                Browse{" "}
                <Link href="/profiles" className="text-[var(--bf-ink)] underline">
                  profiles
                </Link>{" "}
                and{" "}
                <Link href="/explore" className="text-[var(--bf-ink)] underline">
                  shipped projects
                </Link>
                .
              </li>
              <li>Open deploy links and GitHub evidence — don’t trust slogans.</li>
              <li>Request an intro below. We route to the placement lead.</li>
            </ol>
          </div>

          <div className="rounded-2xl border border-[color-mix(in_oklab,var(--bf-ink)_12%,transparent)] bg-[var(--bf-surface)] p-5">
            <h2 className="font-[family-name:var(--font-display)] text-xl text-[var(--bf-ink)]">
              Fee model (summary)
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--bf-steel)]">
              Partner introductions are coordinated through the Hult Cohort
              placement pipeline. Typical engagement is a success-based intro /
              placement fee aligned with the program’s hiring-partner terms —
              not a pay-to-list directory. Exact commercial terms are confirmed
              by the placement lead after your request.
            </p>
            <p className="mt-3 text-sm text-[var(--bf-ink)]">
              Public creators ready for intros ({handles.length}):{" "}
              {handles.length === 0 ? "—" : handles.join(" · ")}
            </p>
          </div>
        </div>

        <PartnersIntroForm />
      </section>
    </AppPageShell>
  );
}
