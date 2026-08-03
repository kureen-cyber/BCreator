"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarClock,
  ChevronDown,
  Clapperboard,
  FolderKanban,
  Handshake,
  LayoutDashboard,
  Mail,
  Menu,
  Settings,
  Sparkles,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/profiles", label: "Profiles", icon: Users },
  { href: "/explore", label: "Explore projects", icon: FolderKanban },
  { href: "/partners", label: "Partners", icon: Handshake },
  { href: "/demo", label: "Demo", icon: Clapperboard },
  { href: "/captions", label: "AI captions", icon: Sparkles },
  { href: "/scheduler", label: "Post scheduler", icon: CalendarClock },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/contact", label: "Contact a Creator", icon: Mail },
] as const;

export function AppNavMenu({ className }: { className?: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  const active =
    ITEMS.find((item) =>
      item.href === "/"
        ? pathname === "/"
        : pathname === item.href || pathname.startsWith(`${item.href}/`),
    ) ?? ITEMS[0];

  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <div ref={rootRef} className={cn("relative shrink-0", className)}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex items-center gap-2 rounded-full border border-[color-mix(in_oklab,var(--bf-ink)_14%,transparent)] bg-[var(--bf-surface)] px-3 py-1.5 text-sm text-[var(--bf-ink)] transition hover:border-[var(--bf-cyan)]"
      >
        <Menu className="h-4 w-4 text-[var(--bf-steel)]" />
        <span className="max-w-[9rem] truncate font-medium">{active.label}</span>
        <ChevronDown
          className={cn(
            "h-4 w-4 text-[var(--bf-steel)] transition",
            open && "rotate-180",
          )}
        />
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          className="absolute left-0 top-[calc(100%+0.4rem)] z-50 min-w-[13.5rem] overflow-hidden rounded-2xl border border-[color-mix(in_oklab,var(--bf-ink)_12%,transparent)] bg-[var(--bf-surface)] py-1 shadow-[0_12px_32px_color-mix(in_oklab,var(--bf-ink)_18%,transparent)]"
        >
          {ITEMS.map(({ href, label, icon: Icon }) => {
            const isActive =
              href === "/"
                ? pathname === "/"
                : pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                role="menuitem"
                className={cn(
                  "flex items-center gap-2.5 px-3.5 py-2.5 text-sm transition",
                  isActive
                    ? "bg-[color-mix(in_oklab,var(--bf-cyan)_18%,white)] text-[var(--bf-ink)]"
                    : "text-[var(--bf-ink)] hover:bg-[color-mix(in_oklab,var(--bf-ink)_5%,white)]",
                )}
              >
                <Icon className="h-4 w-4 text-[var(--bf-cyan)]" />
                {label}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
