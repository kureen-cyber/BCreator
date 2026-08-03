import type { ShowcaseProfile } from "@/lib/showcase-types";

/** Stable seed UUIDs so re-seeding upserts instead of duplicating. */
export const COHORT_SEED_PROFILES: ShowcaseProfile[] = [
  {
    id: "a1111111-1111-4111-8111-111111111101",
    displayName: "Ada Chen",
    handle: "@adachen",
    tagline: "Ships tools that feel inevitable",
    videoDataUrl: null,
    status: "ready",
    isPublic: true,
    projects: [
      {
        id: "a1111111-1111-4111-8111-111111111201",
        title: "Personal site",
        summary: "Week 1 — identity, proof, and a public home for shipped work.",
        link: "https://banterfolio.vercel.app/",
        coverDataUrl: null,
      },
      {
        id: "a1111111-1111-4111-8111-111111111202",
        title: "Sprint board",
        summary: "Week 2 — lightweight PM for cohort chaos.",
        link: "https://banterfolio.vercel.app/",
        coverDataUrl: null,
      },
      {
        id: "a1111111-1111-4111-8111-111111111203",
        title: "Banterfolio captions",
        summary: "Week 4 — vibe marketing captions tied to brand voice.",
        link: "https://banterfolio.vercel.app/captions",
        coverDataUrl: null,
      },
    ],
    createdAt: "2026-07-01T12:00:00.000Z",
    updatedAt: "2026-07-31T12:00:00.000Z",
  },
  {
    id: "a1111111-1111-4111-8111-111111111102",
    displayName: "Jordan Blake",
    handle: "@jordanblake",
    tagline: "Builder-operator. Finish the loop.",
    videoDataUrl: null,
    status: "ready",
    isPublic: true,
    projects: [
      {
        id: "a1111111-1111-4111-8111-111111111211",
        title: "Comms pulse",
        summary: "Week 3 — cohort updates that keep the room aligned.",
        link: "https://banterfolio.vercel.app/",
        coverDataUrl: null,
      },
      {
        id: "a1111111-1111-4111-8111-111111111212",
        title: "Project tracker",
        summary: "Week 2 — status that partners can skim.",
        link: "https://banterfolio.vercel.app/",
        coverDataUrl: null,
      },
      {
        id: "a1111111-1111-4111-8111-111111111213",
        title: "Portfolio wall",
        summary: "Week 1 — personal site with deploy proof.",
        link: "https://banterfolio.vercel.app/profiles",
        coverDataUrl: null,
      },
    ],
    createdAt: "2026-07-01T12:05:00.000Z",
    updatedAt: "2026-07-31T12:05:00.000Z",
  },
  {
    id: "a1111111-1111-4111-8111-111111111103",
    displayName: "Sam Rivera",
    handle: "@samrivera",
    tagline: "AI-accelerated shipping, human taste.",
    videoDataUrl: null,
    status: "ready",
    isPublic: true,
    projects: [
      {
        id: "a1111111-1111-4111-8111-111111111221",
        title: "Vibe marketing studio",
        summary: "Week 4 — Banterfolio surfaces for hiring partners.",
        link: "https://banterfolio.vercel.app/",
        coverDataUrl: null,
      },
      {
        id: "a1111111-1111-4111-8111-111111111222",
        title: "Scheduler drafts",
        summary: "Content calendar for cohort launches.",
        link: "https://banterfolio.vercel.app/scheduler",
        coverDataUrl: null,
      },
      {
        id: "a1111111-1111-4111-8111-111111111223",
        title: "Explore index",
        summary: "Browse shipped project cards across the cohort.",
        link: "https://banterfolio.vercel.app/explore",
        coverDataUrl: null,
      },
    ],
    createdAt: "2026-07-01T12:10:00.000Z",
    updatedAt: "2026-07-31T12:10:00.000Z",
  },
  {
    id: "a1111111-1111-4111-8111-111111111104",
    displayName: "Rebekah Dev",
    handle: "@rebekah-dev",
    tagline: "Opted out of public roster",
    videoDataUrl: null,
    status: "draft",
    isPublic: false,
    projects: [
      {
        id: "a1111111-1111-4111-8111-111111111231",
        title: "Private build notes",
        summary: "Profile marked private — placeholder for privacy demo.",
        link: "",
        coverDataUrl: null,
      },
      {
        id: "a1111111-1111-4111-8111-111111111232",
        title: "",
        summary: "",
        link: "",
        coverDataUrl: null,
      },
      {
        id: "a1111111-1111-4111-8111-111111111233",
        title: "",
        summary: "",
        link: "",
        coverDataUrl: null,
      },
    ],
    createdAt: "2026-07-01T12:15:00.000Z",
    updatedAt: "2026-07-31T12:15:00.000Z",
  },
  {
    id: "a1111111-1111-4111-8111-111111111105",
    displayName: "Casey Nguyen",
    handle: "@caseynguyen",
    tagline: "One week. One ship. No excuses.",
    videoDataUrl: null,
    status: "ready",
    isPublic: true,
    projects: [
      {
        id: "a1111111-1111-4111-8111-111111111241",
        title: "Personal website",
        summary: "Week 1 site with GitHub-visible proof.",
        link: "https://github.com/kureen-cyber/Banterfolio",
        coverDataUrl: null,
      },
      {
        id: "a1111111-1111-4111-8111-111111111242",
        title: "PM app slice",
        summary: "Week 2 coordination tooling for the sprint.",
        link: "https://banterfolio.vercel.app/",
        coverDataUrl: null,
      },
      {
        id: "a1111111-1111-4111-8111-111111111243",
        title: "Comms app slice",
        summary: "Week 3 messaging for cohort alignment.",
        link: "https://banterfolio.vercel.app/contact",
        coverDataUrl: null,
      },
    ],
    createdAt: "2026-07-01T12:20:00.000Z",
    updatedAt: "2026-07-31T12:20:00.000Z",
  },
];

export type PmStatusItem = {
  project: string;
  week: number;
  status: "shipped" | "in-review" | "active";
  detail: string;
};

export const PM_STATUS_SNAPSHOT: PmStatusItem[] = [
  {
    project: "Personal websites",
    week: 1,
    status: "shipped",
    detail: "Cohort identity sites live — proof links in profiles.",
  },
  {
    project: "Project management app",
    week: 2,
    status: "shipped",
    detail: "Sprint boards closed; status mirrored here for partners.",
  },
  {
    project: "Communications app",
    week: 3,
    status: "shipped",
    detail: "Update loops shipped; intros route through /partners.",
  },
  {
    project: "Vibe marketing (Banterfolio)",
    week: 4,
    status: "in-review",
    detail: "Public showcase in review window — profiles + partner portal.",
  },
];
