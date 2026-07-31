import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { AppNavMenu } from "@/components/app-nav-menu";
import { BANTERFOLIO } from "@/lib/banterfolio-brand";

export function AppPageShell({
  children,
  title,
  subtitle,
  wide = false,
}: {
  children: ReactNode;
  title: string;
  subtitle?: string;
  wide?: boolean;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-transparent">
      <header className="flex flex-wrap items-center gap-4 border-b border-[color-mix(in_oklab,var(--bf-ink)_12%,transparent)] bg-[color-mix(in_oklab,var(--bf-surface)_82%,transparent)] px-5 py-4 backdrop-blur-md">
        <AppNavMenu />
        <Link href="/" className="flex min-w-0 items-center gap-3">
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
              {BANTERFOLIO.name}
            </p>
            <p className="truncate text-xs text-[var(--bf-steel)]">
              {BANTERFOLIO.tagline}
            </p>
          </div>
        </Link>
        <Link
          href="/login"
          className="ml-auto rounded-full bg-[var(--bf-coral)] px-3.5 py-1.5 text-sm text-white transition hover:brightness-110"
        >
          Studio
        </Link>
      </header>

      <main
        className={`mx-auto w-full flex-1 px-5 py-10 ${wide ? "max-w-5xl" : "max-w-3xl"}`}
      >
        <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--bf-ink)]">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-2 text-[var(--bf-steel)]">{subtitle}</p>
        )}
        <div className="mt-8">{children}</div>
      </main>
    </div>
  );
}
