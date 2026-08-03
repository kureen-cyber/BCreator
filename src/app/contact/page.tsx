"use client";

import { useEffect, useState } from "react";
import { AppPageShell } from "@/components/app-page-shell";
import { loadProfiles } from "@/lib/showcase-store";
import type { ShowcaseProfile } from "@/lib/showcase-types";

export default function ContactPage() {
  const [profiles, setProfiles] = useState<ShowcaseProfile[]>([]);
  const [creatorId, setCreatorId] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  useEffect(() => {
    void loadProfiles().then((loaded) => {
      const publicOnly = loaded.filter((p) => p.isPublic !== false);
      setProfiles(publicOnly);
      setCreatorId(publicOnly[0]?.id ?? "");
    });
  }, []);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const creator = profiles.find((p) => p.id === creatorId);
    const payload = {
      creatorId,
      creatorName: creator?.displayName ?? "",
      name,
      email,
      message,
      at: new Date().toISOString(),
    };
    try {
      const key = "banterfolio-contact-messages-v1";
      const existing = JSON.parse(
        window.localStorage.getItem(key) ?? "[]",
      ) as unknown[];
      window.localStorage.setItem(
        key,
        JSON.stringify([payload, ...existing].slice(0, 50)),
      );
    } catch {
      // still show success for demo
    }
    setSent(true);
    setMessage("");
  }

  return (
    <AppPageShell
      title="Contact a Creator"
      subtitle="Send a note to someone in the cohort. Messages stay on this device for the MVP."
    >
      {profiles.length === 0 ? (
        <p className="text-sm text-[var(--bf-steel)]">
          No public creators yet. Add a profile on Profiles and leave public
          listing on — opted-out profiles are hidden here.
        </p>
      ) : (
        <form
          onSubmit={onSubmit}
          className="space-y-4 rounded-2xl border border-[color-mix(in_oklab,var(--bf-ink)_12%,transparent)] bg-white p-5"
        >
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[var(--bf-steel)]">
              Creator
            </span>
            <select
              required
              value={creatorId}
              onChange={(e) => setCreatorId(e.target.value)}
              className="w-full rounded-lg border border-[color-mix(in_oklab,var(--bf-ink)_14%,transparent)] px-3 py-2 text-sm outline-none focus:border-[var(--bf-cyan)]"
            >
              {profiles.map((profile) => (
                <option key={profile.id} value={profile.id}>
                  {profile.displayName.trim() || "Untitled"}
                  {profile.handle.trim() ? ` (${profile.handle})` : ""}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[var(--bf-steel)]">
              Your name
            </span>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-[color-mix(in_oklab,var(--bf-ink)_14%,transparent)] px-3 py-2 text-sm outline-none focus:border-[var(--bf-cyan)]"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[var(--bf-steel)]">
              Your email
            </span>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-[color-mix(in_oklab,var(--bf-ink)_14%,transparent)] px-3 py-2 text-sm outline-none focus:border-[var(--bf-cyan)]"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[var(--bf-steel)]">
              Message
            </span>
            <textarea
              required
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-lg border border-[color-mix(in_oklab,var(--bf-ink)_14%,transparent)] px-3 py-2 text-sm outline-none focus:border-[var(--bf-cyan)]"
              placeholder="Loved the project — want to collaborate?"
            />
          </label>

          <button
            type="submit"
            className="rounded-full bg-[var(--bf-coral)] px-5 py-2.5 text-sm font-medium text-white transition hover:brightness-110"
          >
            Send message
          </button>

          {sent && (
            <p className="text-sm text-[var(--bf-cyan)]" role="status">
              Message saved locally. Wire email delivery when you connect a
              backend.
            </p>
          )}
        </form>
      )}
    </AppPageShell>
  );
}
