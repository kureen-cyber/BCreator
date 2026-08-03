import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { ShowcaseProfile, ShowcaseProject } from "@/lib/showcase-types";

type CloudProject = {
  id: string;
  title: string;
  summary: string;
  link: string;
  coverUrl: string | null;
};

type CloudRow = {
  id: string;
  display_name: string;
  handle: string;
  tagline: string;
  status: "draft" | "ready";
  video_url: string | null;
  projects: CloudProject[];
  is_public?: boolean;
  created_at: string;
  updated_at: string;
};

function isHttpUrl(value: string | null | undefined): boolean {
  return Boolean(value && /^https?:\/\//i.test(value));
}

function isDataUrl(value: string | null | undefined): boolean {
  return Boolean(value && value.startsWith("data:"));
}

/** Cloud payload drops huge data-URLs so rows stay mobile-friendly. */
export function toCloudRow(profile: ShowcaseProfile): CloudRow {
  return {
    id: profile.id,
    display_name: profile.displayName,
    handle: profile.handle,
    tagline: profile.tagline,
    status: profile.status,
    video_url: isHttpUrl(profile.videoDataUrl) ? profile.videoDataUrl : null,
    projects: profile.projects.map((project) => ({
      id: project.id,
      title: project.title,
      summary: project.summary,
      link: project.link,
      coverUrl: isHttpUrl(project.coverDataUrl) ? project.coverDataUrl : null,
    })),
    is_public: profile.isPublic !== false,
    created_at: profile.createdAt,
    updated_at: profile.updatedAt,
  };
}

export function fromCloudRow(row: CloudRow): ShowcaseProfile {
  const projects: ShowcaseProject[] = (row.projects ?? []).map((project) => ({
    id: project.id,
    title: project.title ?? "",
    summary: project.summary ?? "",
    link: project.link ?? "",
    coverDataUrl: project.coverUrl ?? null,
  }));

  return {
    id: row.id,
    displayName: row.display_name ?? "",
    handle: row.handle ?? "",
    tagline: row.tagline ?? "",
    videoDataUrl: row.video_url,
    projects,
    status: row.status === "ready" ? "ready" : "draft",
    isPublic: row.is_public !== false,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function preferMedia(
  cloud: string | null,
  local: string | null,
): string | null {
  if (isHttpUrl(local) || isDataUrl(local)) return local;
  if (isHttpUrl(cloud) || isDataUrl(cloud)) return cloud;
  return local ?? cloud;
}

export function mergeCloudAndLocal(
  cloud: ShowcaseProfile[],
  local: ShowcaseProfile[],
): ShowcaseProfile[] {
  const map = new Map<string, ShowcaseProfile>();

  for (const profile of cloud) {
    map.set(profile.id, profile);
  }

  for (const localProfile of local) {
    const existing = map.get(localProfile.id);
    if (!existing) {
      map.set(localProfile.id, localProfile);
      continue;
    }

    const localNewer =
      new Date(localProfile.updatedAt).getTime() >=
      new Date(existing.updatedAt).getTime();

    const base = localNewer ? localProfile : existing;
    const other = localNewer ? existing : localProfile;

    map.set(localProfile.id, {
      ...other,
      ...base,
      videoDataUrl: preferMedia(existing.videoDataUrl, localProfile.videoDataUrl),
      projects: base.projects.map((project, index) => {
        const match =
          other.projects.find((p) => p.id === project.id) ??
          other.projects[index];
        return {
          ...project,
          coverDataUrl: preferMedia(
            match?.coverDataUrl ?? null,
            project.coverDataUrl,
          ),
        };
      }),
    });
  }

  return [...map.values()].sort(
    (a, b) =>
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );
}

export async function fetchCloudProfiles(): Promise<ShowcaseProfile[] | null> {
  if (!isSupabaseConfigured()) return null;

  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("showcase_profiles")
      .select("*")
      .order("updated_at", { ascending: false });

    if (error) {
      console.error("showcase cloud fetch failed", error.message);
      return null;
    }

    return (data as CloudRow[]).map(fromCloudRow);
  } catch (error) {
    console.error("showcase cloud fetch failed", error);
    return null;
  }
}

export async function pushCloudProfiles(
  profiles: ShowcaseProfile[],
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      error:
        "Cloud sync is off — profiles stay on this phone/browser only. Add Supabase keys on Vercel to sync.",
    };
  }

  try {
    const supabase = createClient();
    const rows = profiles.map(toCloudRow);

    if (rows.length === 0) {
      // Keep cloud in sync when user deletes everyone locally.
      const { data: existing } = await supabase
        .from("showcase_profiles")
        .select("id");
      const ids = (existing ?? []).map((row) => row.id as string);
      if (ids.length > 0) {
        const { error } = await supabase
          .from("showcase_profiles")
          .delete()
          .in("id", ids);
        if (error) return { ok: false, error: error.message };
      }
      return { ok: true };
    }

    const { error: upsertError } = await supabase
      .from("showcase_profiles")
      .upsert(rows, { onConflict: "id" });

    if (upsertError) return { ok: false, error: upsertError.message };

    const { data: existing } = await supabase
      .from("showcase_profiles")
      .select("id");
    const keep = new Set(rows.map((row) => row.id));
    const stale = (existing ?? [])
      .map((row) => row.id as string)
      .filter((id) => !keep.has(id));

    if (stale.length > 0) {
      const { error } = await supabase
        .from("showcase_profiles")
        .delete()
        .in("id", stale);
      if (error) return { ok: false, error: error.message };
    }

    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error ? error.message : "Cloud sync failed.",
    };
  }
}
