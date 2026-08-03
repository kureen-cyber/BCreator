export type ShowcaseProject = {
  id: string;
  title: string;
  summary: string;
  link: string;
  coverDataUrl: string | null;
};

export type ProfileStatus = "draft" | "ready";

export type ShowcaseProfile = {
  id: string;
  displayName: string;
  handle: string;
  tagline: string;
  videoDataUrl: string | null;
  projects: ShowcaseProject[];
  status: ProfileStatus;
  /** When false, public surfaces show a private placeholder. */
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
};

export const SHOWCASE_STORAGE_KEY = "banterfolio-profiles-v1";
export const SHOWCASE_IDB_NAME = "banterfolio";
export const SHOWCASE_IDB_STORE = "profiles";
export const MIN_PROJECT_SLOTS = 3;
export const MAX_PROFILES = 64;

export type SaveProfilesResult =
  | { ok: true; at: string; synced?: boolean }
  | { ok: false; error: string };
