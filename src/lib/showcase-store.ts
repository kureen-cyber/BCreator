import {
  MIN_PROJECT_SLOTS,
  SHOWCASE_IDB_NAME,
  SHOWCASE_IDB_STORE,
  SHOWCASE_STORAGE_KEY,
  type ProfileStatus,
  type SaveProfilesResult,
  type ShowcaseProfile,
  type ShowcaseProject,
} from "@/lib/showcase-types";

function emptyProjects(count = MIN_PROJECT_SLOTS): ShowcaseProject[] {
  return Array.from({ length: count }, () => ({
    id: crypto.randomUUID(),
    title: "",
    summary: "",
    link: "",
    coverDataUrl: null,
  }));
}

export function createEmptyProfile(): ShowcaseProfile {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    displayName: "",
    handle: "",
    tagline: "",
    videoDataUrl: null,
    projects: emptyProjects(),
    status: "draft",
    isPublic: true,
    createdAt: now,
    updatedAt: now,
  };
}

export function ensureProjectSlots(profile: ShowcaseProfile): ShowcaseProfile {
  const withSlots =
    profile.projects.length >= MIN_PROJECT_SLOTS
      ? profile
      : {
          ...profile,
          projects: [
            ...profile.projects,
            ...emptyProjects(MIN_PROJECT_SLOTS - profile.projects.length),
          ],
        };

  return {
    ...withSlots,
    status: withSlots.status ?? "draft",
    isPublic: withSlots.isPublic !== false,
  };
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(SHOWCASE_IDB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(SHOWCASE_IDB_STORE)) {
        db.createObjectStore(SHOWCASE_IDB_STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("IndexedDB open failed"));
  });
}

async function idbGetProfiles(): Promise<ShowcaseProfile[] | null> {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(SHOWCASE_IDB_STORE, "readonly");
      const store = tx.objectStore(SHOWCASE_IDB_STORE);
      const request = store.get("all");
      request.onsuccess = () => {
        const value = request.result as ShowcaseProfile[] | undefined;
        resolve(Array.isArray(value) ? value : null);
      };
      request.onerror = () =>
        reject(request.error ?? new Error("IndexedDB read failed"));
    });
  } catch {
    return null;
  }
}

async function idbSetProfiles(
  profiles: ShowcaseProfile[],
): Promise<SaveProfilesResult> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(SHOWCASE_IDB_STORE, "readwrite");
      const store = tx.objectStore(SHOWCASE_IDB_STORE);
      store.put(profiles, "all");
      tx.oncomplete = () => resolve();
      tx.onerror = () =>
        reject(tx.error ?? new Error("IndexedDB write failed"));
    });
    return { ok: true, at: new Date().toISOString() };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Could not save profiles to this browser.",
    };
  }
}

function loadProfilesFromLocalStorage(): ShowcaseProfile[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(SHOWCASE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ShowcaseProfile[];
    if (!Array.isArray(parsed)) return [];
    // Skip metadata-only mirrors written after IndexedDB saves.
    const isLightMirror = parsed.some(
      (p) =>
        p.videoDataUrl === "[stored]" ||
        p.projects?.some((project) => project.coverDataUrl === "[stored]"),
    );
    if (isLightMirror) return [];
    return parsed.map(ensureProjectSlots);
  } catch {
    return [];
  }
}

export async function loadProfiles(): Promise<ShowcaseProfile[]> {
  if (typeof window === "undefined") return [];

  const { fetchCloudProfiles, mergeCloudAndLocal } = await import(
    "@/lib/showcase-cloud"
  );
  const { COHORT_SEED_PROFILES } = await import("@/lib/cohort-seed");

  const fromIdb = await idbGetProfiles();
  const local = (fromIdb ?? loadProfilesFromLocalStorage()).map(
    ensureProjectSlots,
  );

  const cloud = await fetchCloudProfiles();
  const withSeed = mergeCloudAndLocal(
    COHORT_SEED_PROFILES.map(ensureProjectSlots),
    local,
  );

  if (cloud) {
    const merged = mergeCloudAndLocal(
      cloud.map(ensureProjectSlots),
      withSeed,
    );
    await idbSetProfiles(merged);
    return merged;
  }

  if (local.length === 0) {
    await idbSetProfiles(withSeed);
    return withSeed;
  }

  await idbSetProfiles(withSeed);
  return withSeed;
}

export async function saveProfiles(
  profiles: ShowcaseProfile[],
): Promise<SaveProfilesResult> {
  if (typeof window === "undefined") {
    return { ok: false, error: "Save is only available in the browser." };
  }

  const normalized = profiles.map(ensureProjectSlots);
  const idbResult = await idbSetProfiles(normalized);
  if (!idbResult.ok) return idbResult;

  // Keep a light metadata mirror for quick inspection / older code paths.
  try {
    const light = normalized.map((p) => ({
      ...p,
      videoDataUrl: p.videoDataUrl ? "[stored]" : null,
      projects: p.projects.map((project) => ({
        ...project,
        coverDataUrl: project.coverDataUrl ? "[stored]" : null,
      })),
    }));
    window.localStorage.setItem(SHOWCASE_STORAGE_KEY, JSON.stringify(light));
  } catch {
    // IndexedDB is the source of truth for media-heavy profiles.
  }

  const { pushCloudProfiles } = await import("@/lib/showcase-cloud");
  const { isSupabaseConfigured } = await import("@/lib/supabase/config");

  if (isSupabaseConfigured()) {
    const cloudResult = await pushCloudProfiles(normalized);
    if (!cloudResult.ok) {
      return {
        ok: false,
        error: `Saved on this device, but cloud sync failed: ${cloudResult.error}`,
      };
    }
    return {
      ok: true,
      at: idbResult.at,
      synced: true,
    };
  }

  return { ...idbResult, synced: false };
}

export function profileCompleteness(profile: ShowcaseProfile): number {
  const checks = [
    Boolean(profile.displayName.trim()),
    Boolean(profile.handle.trim()),
    Boolean(profile.tagline.trim()),
    Boolean(profile.videoDataUrl),
    profile.projects.some((p) => p.title.trim() && p.summary.trim()),
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

export function suggestStatus(profile: ShowcaseProfile): ProfileStatus {
  return profileCompleteness(profile) >= 80 ? "ready" : "draft";
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("Read failed"));
    reader.readAsDataURL(file);
  });
}
