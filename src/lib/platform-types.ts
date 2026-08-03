export type SocialPlatform =
  | "general"
  | "x"
  | "linkedin"
  | "instagram"
  | "tiktok";

export type DraftStatus = "idea" | "draft" | "scheduled" | "posted";

export type BrandProfile = {
  id: string;
  displayName: string;
  handle: string;
  tagline: string;
  brandVoice: string;
  primaryAudience: string;
  videoDataUrl: string | null;
  projects: BrandProject[];
  createdAt: string;
  updatedAt: string;
};

export type BrandProject = {
  id: string;
  title: string;
  summary: string;
  link: string;
  coverDataUrl: string | null;
};

export type PostDraft = {
  id: string;
  title: string;
  body: string;
  platform: SocialPlatform;
  status: DraftStatus;
  scheduledFor: string | null;
  createdAt: string;
  updatedAt: string;
};

export const PLATFORM_LABELS: Record<SocialPlatform, string> = {
  general: "General",
  x: "X",
  linkedin: "LinkedIn",
  instagram: "Instagram",
  tiktok: "TikTok",
};

export const DRAFT_STATUS_LABELS: Record<DraftStatus, string> = {
  idea: "Idea",
  draft: "Draft",
  scheduled: "Scheduled",
  posted: "Posted",
};

export const BRAND_STORAGE_KEY = "banterfolio-brand-v1";
export const DRAFTS_STORAGE_KEY = "banterfolio-drafts-v1";
export const LOCAL_SESSION_KEY = "banterfolio-local-session";
export const LOCAL_SESSION_COOKIE = "banterfolio-local";
export const DEMO_SESSION_COOKIE = "banterfolio-demo";
