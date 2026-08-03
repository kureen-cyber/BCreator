"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AppPageShell } from "@/components/app-page-shell";
import { PmStatusStrip } from "@/components/pm-status-strip";
import { loadProfiles } from "@/lib/showcase-store";
import type { ShowcaseProfile } from "@/lib/showcase-types";

export default function PartnersPage() {
  const [profiles, setProfiles] = useState<ShowcaseProfile[]>([]);
  const [partnerName, setPartnerName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [studentHandles, setStudentHandles] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void loadProfiles().then(setProfiles);
  }, []);

  const publicCreators = useMemo(
    () => profiles.filter((p) => p.isPublic !== false && p.handle.trim()),
    [profiles],
  );

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setStatus(null);
    try {
      const res = await fetch("/api/request-intro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          partnerName,
          company,
          email,
          studentHandles,
          message,
        }),
      });
      const data = (await res.json()) as { error?: string; ok?: boolean };
      if (!res.ok) throw new Error(data.error || "Could not send intro request");
      setStatus(
        "Intro request received. Placement lead will follow up — usually within one business day.",
      );
      setMessage("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setBusy(false);
    }
  }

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
              Public creators ready for intros:{" "}
              {publicCreators.map((p) => p.handle).join(" · ")}
            </p>
          </div>
        </div>

        <form
          onSubmit={onSubmit}
          className="space-y-4 rounded-2xl border border-[color-mix(in_oklab,var(--bf-coral)_30%,transparent)] bg-[var(--bf-surface)] p-5"
        >
          <h2 className="font-[family-name:var(--font-display)] text-xl text-[var(--bf-ink)]">
            Request intro
          </h2>
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[var(--bf-steel)]">
              Your name
            </span>
            <input
              required
              value={partnerName}
              onChange={(e) => setPartnerName(e.target.value)}
              className="w-full rounded-lg border border-[color-mix(in_oklab,var(--bf-ink)_14%,transparent)] bg-[var(--bf-paper)] px-3 py-2 text-sm outline-none focus:border-[var(--bf-cyan)]"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[var(--bf-steel)]">
              Company
            </span>
            <input
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full rounded-lg border border-[color-mix(in_oklab,var(--bf-ink)_14%,transparent)] bg-[var(--bf-paper)] px-3 py-2 text-sm outline-none focus:border-[var(--bf-cyan)]"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[var(--bf-steel)]">
              Work email
            </span>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-[color-mix(in_oklab,var(--bf-ink)_14%,transparent)] bg-[var(--bf-paper)] px-3 py-2 text-sm outline-none focus:border-[var(--bf-cyan)]"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[var(--bf-steel)]">
              Student(s) of interest
            </span>
            <input
              value={studentHandles}
              onChange={(e) => setStudentHandles(e.target.value)}
              placeholder="@kureen-cyber, @joes9987"
              className="w-full rounded-lg border border-[color-mix(in_oklab,var(--bf-ink)_14%,transparent)] bg-[var(--bf-paper)] px-3 py-2 text-sm outline-none focus:border-[var(--bf-cyan)]"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[var(--bf-steel)]">
              Message
            </span>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Roles, timeline, and what you’re evaluating."
              className="w-full rounded-lg border border-[color-mix(in_oklab,var(--bf-ink)_14%,transparent)] bg-[var(--bf-paper)] px-3 py-2 text-sm outline-none focus:border-[var(--bf-cyan)]"
            />
          </label>
          <button
            type="submit"
            disabled={busy}
            className="rounded-full bg-[var(--bf-coral)] px-5 py-2.5 text-sm font-medium text-white transition hover:brightness-110 disabled:opacity-50"
          >
            {busy ? "Sending…" : "Send intro request"}
          </button>
          {status && (
            <p className="text-sm text-[var(--bf-cyan)]" role="status">
              {status}
            </p>
          )}
          {error && (
            <p className="text-sm text-[var(--bf-coral)]" role="alert">
              {error}
            </p>
          )}
        </form>
      </section>
    </AppPageShell>
  );
}
