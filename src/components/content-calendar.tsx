"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  createEmptyDraft,
  loadDrafts,
  removeDraft,
  saveDrafts,
  upsertDraft,
} from "@/lib/platform-store";
import {
  DRAFT_STATUS_LABELS,
  PLATFORM_LABELS,
  type DraftStatus,
  type PostDraft,
  type SocialPlatform,
} from "@/lib/platform-types";

const PLATFORMS = Object.keys(PLATFORM_LABELS) as SocialPlatform[];
const STATUSES = Object.keys(DRAFT_STATUS_LABELS) as DraftStatus[];

export function ContentCalendar({ embedded = false }: { embedded?: boolean }) {
  const [drafts, setDrafts] = useState<PostDraft[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    setDrafts(loadDrafts());
  }, []);

  const editing = drafts.find((d) => d.id === editingId) ?? null;

  const byDay = useMemo(() => {
    const map = new Map<string, PostDraft[]>();
    for (const draft of drafts) {
      const key = draft.scheduledFor
        ? draft.scheduledFor.slice(0, 10)
        : "unscheduled";
      const list = map.get(key) ?? [];
      list.push(draft);
      map.set(key, list);
    }
    return [...map.entries()].sort(([a], [b]) => {
      if (a === "unscheduled") return 1;
      if (b === "unscheduled") return -1;
      return a.localeCompare(b);
    });
  }, [drafts]);

  function persist(next: PostDraft[]) {
    setDrafts(next);
    saveDrafts(next);
  }

  function addDraft() {
    const draft = createEmptyDraft({
      title: "New draft",
      status: "idea",
      scheduledFor: new Date().toISOString(),
    });
    persist(upsertDraft(drafts, draft));
    setEditingId(draft.id);
  }

  function updateEditing(patch: Partial<PostDraft>) {
    if (!editing) return;
    const next = upsertDraft(drafts, {
      ...editing,
      ...patch,
      updatedAt: new Date().toISOString(),
    });
    persist(next);
  }

  return (
    <div>
      {!embedded && (
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--bf-ink)]">
              Social post scheduler
            </h1>
            <p className="mt-1 text-sm text-[var(--bf-steel)]">
              Queue drafts by platform and date. Live network publish comes
              later — this is the planning layer.
            </p>
          </div>
          <button
            type="button"
            onClick={addDraft}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bf-ink)] px-4 py-2 text-sm text-white"
          >
            <Plus className="h-4 w-4" />
            Schedule post
          </button>
        </div>
      )}
      {embedded && (
        <div className="mb-6 flex justify-end">
          <button
            type="button"
            onClick={addDraft}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bf-ink)] px-4 py-2 text-sm text-white"
          >
            <Plus className="h-4 w-4" />
            Schedule post
          </button>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(280px,360px)]">
        <div className="space-y-6">
          {drafts.length === 0 && (
            <p className="rounded-2xl border border-dashed border-[color-mix(in_oklab,var(--bf-ink)_20%,transparent)] px-4 py-8 text-center text-sm text-[var(--bf-steel)]">
              No scheduled posts yet. Add one here, or generate a caption and
              tap Schedule post.
            </p>
          )}
          {byDay.map(([day, items]) => (
            <section key={day}>
              <h2 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--bf-steel)]">
                {day === "unscheduled" ? "Unscheduled" : day}
              </h2>
              <ul className="space-y-2">
                {items.map((draft) => (
                  <li key={draft.id}>
                    <button
                      type="button"
                      onClick={() => setEditingId(draft.id)}
                      className={`w-full rounded-xl border px-3 py-3 text-left transition ${
                        draft.id === editingId
                          ? "border-[var(--bf-cyan)] bg-[color-mix(in_oklab,var(--bf-cyan)_10%,white)]"
                          : "border-[color-mix(in_oklab,var(--bf-ink)_12%,transparent)] bg-white hover:border-[var(--bf-cyan)]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-[var(--bf-ink)]">
                          {draft.title.trim() || "Untitled"}
                        </span>
                        <span className="text-[10px] uppercase tracking-wider text-[var(--bf-steel)]">
                          {DRAFT_STATUS_LABELS[draft.status]} ·{" "}
                          {PLATFORM_LABELS[draft.platform]}
                        </span>
                      </div>
                      {draft.body && (
                        <p className="mt-1 line-clamp-2 text-xs text-[var(--bf-steel)]">
                          {draft.body}
                        </p>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <aside className="rounded-2xl border border-[color-mix(in_oklab,var(--bf-ink)_12%,transparent)] bg-white p-4">
          {!editing ? (
            <p className="text-sm text-[var(--bf-steel)]">
              Select a draft to edit, or create a new one.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h3 className="font-[family-name:var(--font-display)] text-lg text-[var(--bf-ink)]">
                  Edit scheduled post
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    persist(removeDraft(drafts, editing.id));
                    setEditingId(null);
                  }}
                  className="rounded p-1 text-[var(--bf-coral)]"
                  aria-label="Delete draft"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <label>
                <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[var(--bf-steel)]">
                  Title
                </span>
                <input
                  value={editing.title}
                  onChange={(e) => updateEditing({ title: e.target.value })}
                  className="w-full rounded-lg border border-[color-mix(in_oklab,var(--bf-ink)_14%,transparent)] px-3 py-2 text-sm outline-none focus:border-[var(--bf-cyan)]"
                />
              </label>
              <label>
                <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[var(--bf-steel)]">
                  Body
                </span>
                <textarea
                  value={editing.body}
                  onChange={(e) => updateEditing({ body: e.target.value })}
                  rows={6}
                  className="w-full rounded-lg border border-[color-mix(in_oklab,var(--bf-ink)_14%,transparent)] px-3 py-2 text-sm outline-none focus:border-[var(--bf-cyan)]"
                />
              </label>
              <label>
                <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[var(--bf-steel)]">
                  Platform
                </span>
                <select
                  value={editing.platform}
                  onChange={(e) =>
                    updateEditing({
                      platform: e.target.value as SocialPlatform,
                    })
                  }
                  className="w-full rounded-lg border border-[color-mix(in_oklab,var(--bf-ink)_14%,transparent)] px-3 py-2 text-sm outline-none focus:border-[var(--bf-cyan)]"
                >
                  {PLATFORMS.map((p) => (
                    <option key={p} value={p}>
                      {PLATFORM_LABELS[p]}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[var(--bf-steel)]">
                  Status
                </span>
                <select
                  value={editing.status}
                  onChange={(e) =>
                    updateEditing({ status: e.target.value as DraftStatus })
                  }
                  className="w-full rounded-lg border border-[color-mix(in_oklab,var(--bf-ink)_14%,transparent)] px-3 py-2 text-sm outline-none focus:border-[var(--bf-cyan)]"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {DRAFT_STATUS_LABELS[s]}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[var(--bf-steel)]">
                  Scheduled for
                </span>
                <input
                  type="datetime-local"
                  value={
                    editing.scheduledFor
                      ? editing.scheduledFor.slice(0, 16)
                      : ""
                  }
                  onChange={(e) =>
                    updateEditing({
                      scheduledFor: e.target.value
                        ? new Date(e.target.value).toISOString()
                        : null,
                      status: e.target.value ? "scheduled" : editing.status,
                    })
                  }
                  className="w-full rounded-lg border border-[color-mix(in_oklab,var(--bf-ink)_14%,transparent)] px-3 py-2 text-sm outline-none focus:border-[var(--bf-cyan)]"
                />
              </label>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
