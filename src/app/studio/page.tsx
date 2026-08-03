import Link from "next/link";
import {
  CalendarDays,
  HeartHandshake,
  Sparkles,
  UserRound,
  Users,
} from "lucide-react";

const CARDS = [
  {
    href: "/studio/brand",
    title: "Brand profile",
    body: "Voice, audience, handle, and project proof for captions.",
    icon: UserRound,
  },
  {
    href: "/studio/profiles",
    title: "Edit showcase profiles",
    body: "Update your public Banterfolio cards — privacy opt-out included.",
    icon: Users,
  },
  {
    href: "/studio/interest",
    title: "Interest inbox",
    body: "See partner intros and contact notes about your work.",
    icon: HeartHandshake,
  },
  {
    href: "/studio/captions",
    title: "AI captions",
    body: "Generate three on-brand post options from a topic.",
    icon: Sparkles,
  },
  {
    href: "/studio/calendar",
    title: "Content calendar",
    body: "Save drafts and schedule dates — publish later.",
    icon: CalendarDays,
  },
] as const;

export default function StudioHomePage() {
  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--bf-ink)]">
        Creator dashboard
      </h1>
      <p className="mt-2 max-w-xl text-[var(--bf-steel)]">
        Public visitors browse the showcase. Cohort members use Studio to edit
        profiles, check hiring interest, and run the caption → calendar loop.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CARDS.map(({ href, title, body, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="rounded-2xl border border-[color-mix(in_oklab,var(--bf-ink)_12%,transparent)] bg-white p-5 transition hover:border-[var(--bf-cyan)]"
          >
            <Icon className="h-5 w-5 text-[var(--bf-cyan)]" />
            <h2 className="mt-3 font-[family-name:var(--font-display)] text-lg text-[var(--bf-ink)]">
              {title}
            </h2>
            <p className="mt-1 text-sm text-[var(--bf-steel)]">{body}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
