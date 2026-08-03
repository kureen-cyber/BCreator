"use client";

import Image from "next/image";
import Link from "next/link";
import { AppNavMenu } from "@/components/app-nav-menu";
import { BANTERFOLIO } from "@/lib/banterfolio-brand";
import { COHORT } from "@/lib/cohort-story";
import { PmStatusStrip } from "@/components/pm-status-strip";

export function CohortDashboard() {
  return (
    <div className="min-h-screen bg-transparent text-[var(--bf-ink)]">
      <header className="relative z-20 flex flex-wrap items-center gap-4 px-5 py-4 md:px-8">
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
          <p className="hidden font-[family-name:var(--font-display)] text-lg tracking-tight sm:block">
            {BANTERFOLIO.name}
          </p>
        </div>
        <Link
          href="/login"
          className="ml-auto rounded-full bg-[var(--bf-coral)] px-3.5 py-1.5 text-sm text-white transition hover:brightness-110"
        >
          Studio
        </Link>
      </header>

      <section className="bf-hero relative isolate min-h-[calc(100svh-4.5rem)] overflow-hidden">
        <div className="bf-hero-plane absolute inset-0" aria-hidden />
        <div className="bf-hero-mesh absolute inset-0" aria-hidden />
        <div className="relative z-10 mx-auto flex min-h-[calc(100svh-4.5rem)] max-w-5xl flex-col justify-end px-5 pb-16 pt-10 md:px-8 md:pb-20">
          <p className="bf-rise font-[family-name:var(--font-display)] text-4xl leading-[0.95] tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl">
            {BANTERFOLIO.name}
          </p>
          <h1 className="bf-rise bf-rise-delay-1 mt-5 max-w-2xl font-[family-name:var(--font-display)] text-2xl leading-snug text-[color-mix(in_oklab,white_92%,var(--bf-cyan))] sm:text-3xl">
            Four products. One week each. A cohort that ships.
          </h1>
          <p className="bf-rise bf-rise-delay-2 mt-4 max-w-xl text-base leading-relaxed text-[color-mix(in_oklab,white_78%,transparent)] sm:text-lg">
            Meet the builders who moved week by week — from personal sites to
            project tools, communications, and vibe marketing — proving
            AI-powered, hands-on learning can turn each seven-day sprint into
            working software.
          </p>
          <div className="bf-rise bf-rise-delay-3 mt-8 flex flex-wrap gap-3">
            <Link
              href="#sprint"
              className="rounded-full bg-[var(--bf-coral)] px-5 py-2.5 text-sm font-medium text-white transition hover:brightness-110"
            >
              See the sprint
            </Link>
            <Link
              href="/captions"
              className="rounded-full border border-white/35 bg-white/10 px-5 py-2.5 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-white/18"
            >
              AI captions
            </Link>
            <Link
              href="/scheduler"
              className="rounded-full border border-white/35 bg-white/10 px-5 py-2.5 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-white/18"
            >
              Post scheduler
            </Link>
            <Link
              href="/partners"
              className="rounded-full border border-white/35 bg-white/10 px-5 py-2.5 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-white/18"
            >
              Partners
            </Link>
            <Link
              href="/profiles"
              className="rounded-full border border-transparent px-5 py-2.5 text-sm font-medium text-white/85 transition hover:text-white"
            >
              Meet creators
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-5 pb-4 md:px-8">
        <PmStatusStrip />
      </div>

      <section
        id="sprint"
        className="mx-auto max-w-5xl px-5 py-20 md:px-8 md:py-24"
      >
        <h2 className="font-[family-name:var(--font-display)] text-3xl tracking-tight md:text-4xl">
          The weekly arc
        </h2>
        <p className="mt-3 max-w-2xl text-[var(--bf-steel)]">
          Each build was designed, coded, and shipped in its own week —{" "}
          {COHORT.timeframe.toLowerCase()}. The clock was the teacher, and
          finishing every sprint was the proof.
        </p>

        <ol className="mt-12 space-y-0">
          {COHORT.projects.map((project, index) => (
            <li
              key={project.title}
              className="bf-timeline-item grid gap-3 border-l-2 border-[color-mix(in_oklab,var(--bf-cyan)_55%,transparent)] py-6 pl-6 md:grid-cols-[7rem_minmax(0,1fr)] md:gap-8"
              style={{ animationDelay: `${0.08 * index}s` }}
            >
              <span className="font-[family-name:var(--font-mono)] text-xs uppercase tracking-[0.16em] text-[var(--bf-cyan)]">
                Week {project.weekOrder}
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--bf-steel)]">
                  {project.focus}
                </p>
                <h3 className="mt-1 font-[family-name:var(--font-display)] text-2xl">
                  {project.title}
                </h3>
                <p className="mt-2 max-w-xl text-[var(--bf-steel)]">
                  {project.summary}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="relative overflow-hidden border-y border-[color-mix(in_oklab,var(--bf-ink)_10%,transparent)] bg-[color-mix(in_oklab,var(--bf-cyan)_8%,var(--bf-paper))]">
        <div className="bf-pulse-glow absolute -right-24 top-0 h-64 w-64 rounded-full bg-[var(--bf-coral)]/15 blur-3xl" aria-hidden />
        <div className="relative mx-auto max-w-5xl px-5 py-20 md:px-8 md:py-24">
          <h2 className="font-[family-name:var(--font-display)] text-3xl tracking-tight md:text-4xl">
            What the cohort practiced
          </h2>
          <p className="mt-3 max-w-2xl text-[var(--bf-steel)]">
            The point was not slides. It was shipping on a weekly cadence —
            and using AI to accelerate learning loops, debug faster, and turn
            ideas into working software people can use.
          </p>
          <ul className="mt-10 grid gap-6 sm:grid-cols-2">
            {COHORT.outcomes.map((outcome) => (
              <li
                key={outcome}
                className="border-l-2 border-[var(--bf-coral)] pl-4 text-lg text-[var(--bf-ink)]"
              >
                {outcome}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-5 py-20 md:px-8 md:py-24">
        <h2 className="font-[family-name:var(--font-display)] text-3xl tracking-tight md:text-4xl">
          Why Banterfolio exists
        </h2>
        <p className="mt-3 max-w-2xl text-lg leading-relaxed text-[var(--bf-steel)]">
          {COHORT.thesis} This dashboard is the front door: the story of the
          sprint, the projects they engaged in, and the creators behind the
          work.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link
            href="/profiles"
            className="rounded-full bg-[var(--bf-ink)] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[color-mix(in_oklab,var(--bf-ink)_88%,var(--bf-cyan))]"
          >
            Open creator profiles
          </Link>
          <Link
            href="/contact"
            className="rounded-full border border-[color-mix(in_oklab,var(--bf-ink)_18%,transparent)] px-5 py-2.5 text-sm font-medium text-[var(--bf-ink)] transition hover:border-[var(--bf-cyan)]"
          >
            Contact a creator
          </Link>
        </div>
      </section>
    </div>
  );
}
