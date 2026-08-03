/**
 * Upsert COHORT_SEED_PROFILES into Supabase and remove stale placeholder rows.
 * Usage: node --env-file=.env.local scripts/seed-supabase-cohort.mjs
 */
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

// Load generated seed by evaluating the TS-ish JSON array is awkward;
// import the built raw JSON instead and map to cloud rows.
const people = JSON.parse(
  readFileSync(new URL("./cohort-raw.json", import.meta.url), "utf8"),
);

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL / ANON_KEY");
  process.exit(1);
}

const { createHash } = await import("node:crypto");
function uuidFrom(key) {
  const hex = createHash("sha1").update(key).digest("hex").slice(0, 32);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

function padProjects(projects) {
  const slots = [...projects];
  while (slots.length < 3) {
    slots.push({
      idKey: `empty-${slots.length}`,
      title: "",
      summary: "",
      link: "",
    });
  }
  return slots.slice(0, Math.max(3, projects.length));
}

const now = new Date().toISOString();
const rows = people.map((person) => {
  const id = uuidFrom(`banterfolio-profile:${person.handle.toLowerCase()}`);
  const projects = padProjects(person.projects).map((project) => ({
    id: uuidFrom(`banterfolio-project:${person.handle}:${project.idKey}`),
    title: project.title,
    summary: project.summary,
    link: project.link,
    coverUrl: null,
  }));
  const hasLinks = person.projects.some((p) => p.link);
  return {
    id,
    display_name: person.displayName,
    handle: person.handle,
    tagline: hasLinks
      ? "Cohort builder — GitHub-visible proof from the Hult pilot."
      : "Cohort builder — submission on file in hult-cohort-program.",
    status: hasLinks ? "ready" : "draft",
    video_url: null,
    projects,
    is_public: true,
    created_at: now,
    updated_at: now,
  };
});

const supabase = createClient(url, key);

// Drop known old placeholder ids + any previous seed rows we are replacing.
const keep = new Set(rows.map((r) => r.id));
const { data: existing } = await supabase.from("showcase_profiles").select("id");
const stale = (existing ?? [])
  .map((r) => r.id)
  .filter((id) => !keep.has(id));

if (stale.length) {
  const { error } = await supabase.from("showcase_profiles").delete().in("id", stale);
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
console.log(`Upserted ${rows.length} cohort profiles`);
