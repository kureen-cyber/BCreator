import Link from "next/link";
import { PM_STATUS_SNAPSHOT } from "@/lib/cohort-seed";
import { cn } from "@/lib/utils";

const STATUS_LABEL = {
  shipped: "Shipped",
  "in-review": "In review",
  active: "Active",
} as const;

export function PmStatusStrip({ className }: { className?: string }) {
  return (
    <section
      className={cn(
        "rounded-2xl border border-[color-mix(in_oklab,var(--bf-cyan)_35%,transparent)] bg-[var(--bf-surface)] p-4",
        className,
      )}
      aria-label="PM status snapshot"
    >
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--bf-steel)]">
            PM status · cohort snapshot
          </p>
          <h2 className="font-[family-name:var(--font-display)] text-lg text-[var(--bf-ink)]">
            Real sprint progress — not lorem ipsum
          </h2>
        </div>
        <Link
          href="/partners"
          className="text-xs font-medium text-[var(--bf-coral)] hover:underline"
        >
          Request intro →
        </Link>
      </div>
      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {PM_STATUS_SNAPSHOT.map((item) => (
          <li
            key={item.project}
            className="rounded-xl border border-[color-mix(in_oklab,var(--bf-ink)_10%,transparent)] bg-[color-mix(in_oklab,var(--bf-paper)_70%,var(--bf-surface))] px-3 py-3"
          >
            <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--bf-cyan)]">
              Week {item.week} · {STATUS_LABEL[item.status]}
            </p>
            <p className="mt-1 text-sm font-semibold text-[var(--bf-ink)]">
              {item.project}
            </p>
            <p className="mt-1 text-xs text-[var(--bf-steel)]">{item.detail}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
