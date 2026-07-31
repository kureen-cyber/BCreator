import {
  BRAND_STORAGE_KEY,
  DRAFTS_STORAGE_KEY,
  type BrandProfile,
  type BrandProject,
  type DraftStatus,
  type PostDraft,
  type SocialPlatform,
} from "@/lib/platform-types";

function emptyProjects(count = 3): BrandProject[] {
  return Array.from({ length: count }, () => ({
    id: crypto.randomUUID(),
    title: "",
    summary: "",
    link: "",
    coverDataUrl: null,
  }));
}

export function createEmptyBrandProfile(): BrandProfile {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    displayName: "",
    handle: "",
    tagline: "",
    brandVoice: "",
    primaryAudience: "",
    videoDataUrl: null,
    projects: emptyProjects(),
    createdAt: now,
    updatedAt: now,
  };
}

export function createEmptyDraft(
  patch: Partial<PostDraft> = {},
): PostDraft {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    title: "",
    body: "",
    platform: "general",
    status: "idea",
    scheduledFor: null,
    createdAt: now,
    updatedAt: now,
    ...patch,
  };
}

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function loadBrandProfile(): BrandProfile {
  const stored = readJson<BrandProfile | null>(BRAND_STORAGE_KEY, null);
  if (!stored) return createEmptyBrandProfile();
  if (!stored.projects?.length) {
    return { ...stored, projects: emptyProjects() };
  }
  return stored;
}

export function saveBrandProfile(profile: BrandProfile) {
  writeJson(BRAND_STORAGE_KEY, {
    ...profile,
    updatedAt: new Date().toISOString(),
  });
}

export function loadDrafts(): PostDraft[] {
  const drafts = readJson<PostDraft[]>(DRAFTS_STORAGE_KEY, []);
  return Array.isArray(drafts) ? drafts : [];
}

export function saveDrafts(drafts: PostDraft[]) {
  writeJson(DRAFTS_STORAGE_KEY, drafts);
}

export function upsertDraft(drafts: PostDraft[], draft: PostDraft): PostDraft[] {
  const index = drafts.findIndex((d) => d.id === draft.id);
  if (index === -1) return [draft, ...drafts];
  const next = [...drafts];
  next[index] = { ...draft, updatedAt: new Date().toISOString() };
  return next;
}

export function removeDraft(drafts: PostDraft[], id: string): PostDraft[] {
  return drafts.filter((d) => d.id !== id);
}

export function isSocialPlatform(value: string): value is SocialPlatform {
  return ["general", "x", "linkedin", "instagram", "tiktok"].includes(value);
}

export function isDraftStatus(value: string): value is DraftStatus {
  return ["idea", "draft", "scheduled", "posted"].includes(value);
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("Read failed"));
    reader.readAsDataURL(file);
  });
}
