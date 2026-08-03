"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BANTERFOLIO } from "@/lib/banterfolio-brand";
import { startLocalSession } from "@/lib/local-session";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const configured = isSupabaseConfigured();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setBusy(true);

    try {
      if (!configured) {
        startLocalSession();
        router.push("/studio");
        return;
      }

      const { createClient } = await import("@/lib/supabase/client");
      const supabase = createClient();

      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setMessage("Check your email to confirm, then sign in.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        router.push("/studio");
      }
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Auth failed");
    } finally {
      setBusy(false);
    }
  }

  function enterLocal() {
    startLocalSession();
    router.push("/studio");
  }

  return (
    <div className="mx-auto flex min-h-full w-full max-w-md flex-col justify-center px-6 py-12">
      <p className="font-[family-name:var(--font-display)] text-3xl text-[var(--bf-ink)]">
        {BANTERFOLIO.name}
      </p>
      <h1 className="mt-2 text-lg text-[var(--bf-steel)]">
        {mode === "login" ? "Sign in to Studio" : "Create your Studio account"}
      </h1>

      {!configured && (
        <p className="mt-4 rounded-lg border border-[color-mix(in_oklab,var(--bf-cyan)_40%,transparent)] bg-[color-mix(in_oklab,var(--bf-cyan)_10%,white)] px-3 py-2 text-sm text-[var(--bf-ink)]">
          Supabase env vars are not set — Studio runs in local mode on this
          device. Add keys from <code className="font-mono text-xs">.env.example</code>{" "}
          when you are ready.
        </p>
      )}

      <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-4">
        <label className="block">
          <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[var(--bf-steel)]">
            Email
          </span>
          <input
            type="email"
            required={configured}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-[color-mix(in_oklab,var(--bf-ink)_14%,transparent)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--bf-cyan)]"
            placeholder="you@startup.dev"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[var(--bf-steel)]">
            Password
          </span>
          <input
            type="password"
            required={configured}
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-[color-mix(in_oklab,var(--bf-ink)_14%,transparent)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--bf-cyan)]"
            placeholder="••••••••"
          />
        </label>

        {message && (
          <p className="text-sm text-[var(--bf-coral)]">{message}</p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="rounded-full bg-[var(--bf-coral)] px-4 py-2.5 text-sm font-medium text-white transition hover:brightness-110 disabled:opacity-50"
        >
          {busy
            ? "Working…"
            : configured
              ? mode === "login"
                ? "Sign in"
                : "Sign up"
              : "Enter Studio (local)"}
        </button>
      </form>

      {configured && (
        <button
          type="button"
          onClick={enterLocal}
          className="mt-3 text-left text-sm text-[var(--bf-steel)] underline-offset-2 hover:underline"
        >
          Or continue in local mode
        </button>
      )}

      <p className="mt-6 text-sm text-[var(--bf-steel)]">
        {mode === "login" ? (
          <>
            No account?{" "}
            <Link href="/signup" className="text-[var(--bf-ink)] underline">
              Sign up
            </Link>
          </>
        ) : (
          <>
            Already have one?{" "}
            <Link href="/login" className="text-[var(--bf-ink)] underline">
              Sign in
            </Link>
          </>
        )}
        {" · "}
        <Link href="/demo" className="text-[var(--bf-ink)] underline">
          Reviewer demo
        </Link>
        {" · "}
        <Link href="/" className="text-[var(--bf-ink)] underline">
          Showcase
        </Link>
      </p>
    </div>
  );
}
