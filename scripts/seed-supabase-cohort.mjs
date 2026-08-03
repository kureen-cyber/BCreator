/**
 * Upsert COHORT_SEED_PROFILES into Supabase and remove stale rows.
 * Usage: node --env-file=.env.local scripts/seed-supabase-cohort.mjs
 */
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const people = JSON.parse(
  readFileSync(new URL("./cohort-raw.json", import.meta.url), "utf8"),
);

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL / ANON_KEY");
  process.exit(1);
}

const PROJECT_TITLES = {
  1: "Project Management App",
  2: "Communication App",
  3: "Cohort Vibe Marketing App",
};

function uuidFrom(key) {
  const hex = createHash("sha1").update(key).digest("hex").slice(0, 32);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

function coverFromDeploy(link) {
  if (!link || !/^https?:\/\//i.test(link)) return null;
  return `https://image.thum.io/get/width/960/crop/540/noanimate/${link}`;
}

function normalizeWeekSlots(projects) {
  const byWeek = new Map(projects.map((p) => [p.weekOrder, p]));
  return [1, 2, 3].map((week) => {
    const existing = byWeek.get(week);
    if (existing) {
      return {
        ...existing,
        title: PROJECT_TITLES[week],
        coverUrl: existing.coverUrl || coverFromDeploy(existing.link),
      };
    }
    return {
      idKey: `empty-w${week}`,
      weekOrder: week,
      title: PROJECT_TITLES[week],
      summary: "",
      link: "",
      coverUrl: null,
    };
  });
}

const now = new Date().toISOString();
const rows = people.map((person) => {
  const id = uuidFrom(`banterfolio-profile:${person.handle.toLowerCase()}`);
  const projects = normalizeWeekSlots(person.projects).map((project) => ({
    id: uuidFrom(`banterfolio-project:${person.handle}:w${project.weekOrder}`),
    title: project.title,
    summary: project.summary || "",
    link: project.link || "",
    coverUrl: project.coverUrl || null,
  }));
  const shipped = person.projects.filter((p) => p.link);
  return {
    id,
    display_name: person.displayName,
    handle: person.handle,
    tagline: shipped.length
      ? `Cohort builder — ${shipped.length} weekly submission${shipped.length === 1 ? "" : "s"} with public proof.`
      : "Cohort builder — submission on file in hult-cohort-program.",
    status: shipped.length ? "ready" : "draft",
    video_url: null,
    projects,
    is_public: true,
    created_at: now,
    updated_at: now,
  };
});

const supabase = createClient(url, key);
const keep = new Set(rows.map((r) => r.id));
const { data: existing } = await supabase.from("showcase_profiles").select("id");
const stale = (existing ?? [])
  .map((r) => r.id)
  .filter((id) => !keep.has(id));

if (stale.length) {
  const { error } = await supabase
    .from("showcase_profiles")
    .delete()
    .in("id", stale);
  if (error) {
    console.error("delete stale failed", error.message);
    process.exit(1);
  }
  console.log(`Removed ${stale.length} stale profiles`);
}

const { error } = await supabase
  .from("showcase_profiles")
  .upsert(rows, { onConflict: "id" });
if (error) {
  console.error("upsert failed", error.message);
  process.exit(1);
}

const withCovers = rows.filter((r) =>
  r.projects.some((p) => p.coverUrl),
).length;
console.log(
  `Upserted ${rows.length} cohort profiles (${withCovers} with cover images)`,
);
