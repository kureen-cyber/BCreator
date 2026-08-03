"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarDays,
  HeartHandshake,
  LayoutDashboard,
  LogOut,
  Sparkles,
  UserRound,
  Users,
} from "lucide-react";
import { BANTERFOLIO } from "@/lib/banterfolio-brand";
import { endDemoSession, hasDemoSession } from "@/lib/demo-session";
import { endLocalSession } from "@/lib/local-session";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

const NAV = [
  { href: "/studio", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/studio/brand", label: "Brand", icon: UserRound },
  { href: "/studio/profiles", label: "Profiles", icon: Users },
  { href: "/studio/interest", label: "Interest", icon: HeartHandshake },
  { href: "/studio/captions", label: "Captions", icon: Sparkles },
  { href: "/studio/calendar", label: "Calendar", icon: CalendarDays },
] as const;

export function StudioShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [demo, setDemo] = useState(false);

  useEffect(() => {
    setDemo(hasDemoSession());
  }, []);

  async function signOut() {
    endLocalSession();
    endDemoSession();
    if (isSupabaseConfigured()) {
      try {
        const { createClient } = await import("@/lib/supabase/client");
        await createClient().auth.signOut();
      } catch {
        // local-only path
      }
    }
    router.push("/");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bf-paper)]">
      {demo && (
        <div className="border-b border-[color-mix(in_oklab,var(--bf-sun)_45%,transparent)] bg-[color-mix(in_oklab,var(--bf-sun)_16%,var(--bf-surface))] px-5 py-2 text-center text-xs text-[var(--bf-ink)]">
          Reviewer demo mode — Studio is unlocked without signup.{" "}
          <Link href="/demo" className="underline">
            Demo home
          </Link>
        </div>
      )}
      <header className="flex flex-wrap items-center gap-4 border-b border-[color-mix(in_oklab,var(--bf-ink)_12%,transparent)] px-5 py-4">
        <Link href="/studio" className="flex min-w-0 items-center gap-3">
          <Image
            src={BANTERFOLIO.logoSrc}
            alt={`${BANTERFOLIO.name} mark`}
            width={168}
            height={40}
            className="h-9 w-auto object-contain"
            priority
          />
          <div className="min-w-0">
            <p className="font-[family-name:var(--font-display)] text-lg tracking-tight text-[var(--bf-ink)]">
              Studio
            </p>
            <p className="truncate text-xs text-[var(--bf-steel)]">
              Profiles · interest · captions · calendar
            </p>
          </div>
        </Link>

        <nav className="ml-auto flex flex-wrap items-center gap-1">
          {NAV.map(({ href, label, icon: Icon, ...rest }) => {
            const exact = "exact" in rest && rest.exact;
            const active = exact
              ? pathname === href
              : pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition",
                  active
                    ? "bg-[var(--bf-cyan)] text-[var(--bf-ink)]"
                    : "text-[var(--bf-ink)] hover:bg-[color-mix(in_oklab,var(--bf-ink)_6%,transparent)]",
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            );
          })}
          <Link
            href="/"
            className="ml-1 rounded-full px-3 py-1.5 text-sm text-[var(--bf-steel)] hover:text-[var(--bf-ink)]"
          >
            Showcase
          </Link>
          <button
            type="button"
            onClick={() => void signOut()}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-[var(--bf-coral)] hover:bg-[color-mix(in_oklab,var(--bf-coral)_12%,transparent)]"
          >
            <LogOut className="h-4 w-4" />
            Out
          </button>
        </nav>
      </header>
      <div className="mx-auto w-full max-w-5xl flex-1 px-5 py-8">{children}</div>
    </div>
  );
}
