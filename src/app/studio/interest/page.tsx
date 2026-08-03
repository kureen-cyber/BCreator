"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { COHORT_SEED_PROFILES } from "@/lib/cohort-seed";
import { hasDemoSession } from "@/lib/demo-session";

type IntroRow = {
  id: string;
  partner_name: string;
  company: string;
  email: string;
  student_handles: string;
  message: string;
  created_at: string;
};

type LocalContact = {
  creatorName?: string;
  name: string;
  email: string;
  message: string;
  at: string;
};

export default function StudioInterestPage() {
  const [handle, setHandle] = useState("");
  const [intros, setIntros] = useState<IntroRow[]>([]);
  const [contacts, setContacts] = useState<LocalContact[]>([]);
  const [demo, setDemo] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handles = useMemo(
    () => COHORT_SEED_PROFILES.map((p) => p.handle).sort(),
    [],
  );

  useEffect(() => {
    setDemo(hasDemoSession());
    try {
      const raw = window.localStorage.getItem("banterfolio-contact-messages-v1");
      if (raw) setContacts(JSON.parse(raw) as LocalContact[]);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const q = handle.trim()
      ? `?handle=${encodeURIComponent(handle)}`
      : "";
    void fetch(`/api/interest${q}`)
      .then(async (res) => {
        const data = (await res.json()) as {
          intros?: IntroRow[];
          error?: string;
          demo?: boolean;
        };
        if (!res.ok) throw new Error(data.error || "Could not load interest");
        setIntros(data.intros ?? []);
        if (data.demo) setDemo(true);
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Load failed"),
      );
  }, [handle]);

  const filteredContacts = useMemo(() => {
    if (!handle.trim()) return contacts;
    const needle = handle.replace(/^@/, "").toLowerCase();
    return contacts.filter((c) =>
      (c.creatorName ?? "").toLowerCase().includes(needle),
    );
  }, [contacts, handle]);

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--bf-ink)]">
        Interest
      </h1>
      <p className="mt-2 max-w-2xl text-[var(--bf-steel)]">
        Partner intro requests and public contact notes for your handle.
        {demo ? " Demo mode shows the full cohort inbox." : null}
      </p>

      <label className="mt-6 block max-w-sm">
        <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[var(--bf-steel)]">
          Your cohort handle
        </span>
        <select
          value={handle}
          onChange={(e) => setHandle(e.target.value)}
          className="w-full rounded-lg border border-[color-mix(in_oklab,var(--bf-ink)_14%,transparent)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--bf-cyan)]"
        >
          <option value="">All (demo / placement view)</option>
          {handles.map((h) => (
            <option key={h} value={h}>
              {h}
            </option>
          ))}
        </select>
      </label>

      {error && <p className="mt-4 text-sm text-[var(--bf-coral)]">{error}</p>}

      <section className="mt-8">
        <h2 className="font-[family-name:var(--font-display)] text-xl text-[var(--bf-ink)]">
          Partner intros
        </h2>
        {intros.length === 0 ? (
          <p className="mt-3 text-sm text-[var(--bf-steel)]">
            No intro requests yet. Partners submit from{" "}
            <Link href="/partners" className="underline">
              /partners
            </Link>
            .
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {intros.map((row) => (
              <li
                key={row.id}
                className="rounded-2xl border border-[color-mix(in_oklab,var(--bf-ink)_12%,transparent)] bg-white p-4"
              >
                <p className="text-sm font-semibold text-[var(--bf-ink)]">
                  {row.partner_name}
                  {row.company ? ` · ${row.company}` : ""}
                </p>
                <p className="mt-1 text-xs text-[var(--bf-steel)]">
                  {row.email} · handles: {row.student_handles || "—"} ·{" "}
                  {new Date(row.created_at).toLocaleString()}
                </p>
                {row.message ? (
                  <p className="mt-2 text-sm text-[var(--bf-ink)]">{row.message}</p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-10">
        <h2 className="font-[family-name:var(--font-display)] text-xl text-[var(--bf-ink)]">
          Contact a Creator notes
        </h2>
        <p className="mt-1 text-xs text-[var(--bf-steel)]">
          Browser-local messages from the public contact form on this device.
        </p>
        {filteredContacts.length === 0 ? (
          <p className="mt-3 text-sm text-[var(--bf-steel)]">No local notes.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {filteredContacts.map((row, index) => (
              <li
                key={`${row.at}-${index}`}
                className="rounded-2xl border border-[color-mix(in_oklab,var(--bf-ink)_12%,transparent)] bg-white p-4"
              >
                <p className="text-sm font-semibold text-[var(--bf-ink)]">
                  {row.name} → {row.creatorName || "creator"}
                </p>
                <p className="mt-1 text-xs text-[var(--bf-steel)]">
                  {row.email} · {new Date(row.at).toLocaleString()}
                </p>
                <p className="mt-2 text-sm text-[var(--bf-ink)]">{row.message}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
