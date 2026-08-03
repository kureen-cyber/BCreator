"use client";

import { useState } from "react";

export function PartnersIntroForm() {
  const [partnerName, setPartnerName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [studentHandles, setStudentHandles] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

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
  );
}
