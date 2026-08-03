"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppPageShell } from "@/components/app-page-shell";
import { startDemoSession } from "@/lib/demo-session";

export default function DemoPage() {
  const router = useRouter();

  useEffect(() => {
    startDemoSession();
  }, []);

  function enterStudio() {
    startDemoSession();
    router.push("/studio");
    router.refresh();
  }

  return (
    <AppPageShell
      title="Reviewer demo"
      subtitle="Explore Studio without signing up — read-only tour of brand, captions, calendar, profiles, and interest."
      wide
    >
      <div className="rounded-2xl border border-[color-mix(in_oklab,var(--bf-cyan)_40%,transparent)] bg-[var(--bf-surface)] p-6">
        <p className="text-sm text-[var(--bf-steel)]">
          Public showcase pages stay open to everyone. This demo unlocks the
          Studio shell so reviewers can click through creator tools without an
          account. Changes stay on this browser only.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={enterStudio}
            className="rounded-full bg-[var(--bf-coral)] px-5 py-2.5 text-sm font-medium text-white transition hover:brightness-110"
          >
            Enter Studio demo
          </button>
          <Link
            href="/profiles"
            className="rounded-full border border-[color-mix(in_oklab,var(--bf-ink)_14%,transparent)] px-5 py-2.5 text-sm text-[var(--bf-ink)]"
          >
            Browse public profiles
          </Link>
          <Link
            href="/partners"
            className="rounded-full border border-[color-mix(in_oklab,var(--bf-ink)_14%,transparent)] px-5 py-2.5 text-sm text-[var(--bf-ink)]"
          >
            Partners portal
          </Link>
        </div>
      </div>
    </AppPageShell>
  );
}
