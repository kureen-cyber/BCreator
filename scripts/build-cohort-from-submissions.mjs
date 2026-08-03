import { execSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

function gh(cmd) {
  return execSync(`gh ${cmd}`, {
    encoding: "utf8",
    maxBuffer: 30 * 1024 * 1024,
  });
}

function uuidFrom(key) {
  const hex = createHash("sha1").update(key).digest("hex").slice(0, 32);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

const PROJECT_TITLES = {
  1: "PM platform",
  2: "Communications app",
  3: "Public showcase",
};

const list = JSON.parse(
  gh("api repos/rogerSuperBuilderAlpha/hult-cohort-program/contents/submissions"),
);

const files = [];
for (const item of list) {
  if (item.type === "file" && /\.(md|txt)$/i.test(item.name)) {
    if (!/^(AGENTS|CLAUDE|CHECKLIST|DESIGN-SPEC|PLAN|TESTING|VOICE|AUDIT)/i.test(item.name)) {
      files.push({ path: item.path, label: item.name });
    }
    continue;
  }
  if (item.type === "dir") {
    // Repo-style submission folders: prefer README as the submission doc.
    const kids = JSON.parse(
      gh(
        `api repos/rogerSuperBuilderAlpha/hult-cohort-program/contents/${item.path}`,
      ),
    );
    const readme = kids.find(
      (k) => k.type === "file" && /^readme\.md$/i.test(k.name),
    );
    if (readme) {
      files.push({ path: readme.path, label: item.name });
      continue;
    }
    for (const k of kids) {
      if (
        k.type === "file" &&
        /\.(md|txt)$/i.test(k.name) &&
        !/^(AGENTS|CLAUDE|CHECKLIST|DESIGN-SPEC|PLAN|TESTING|VOICE|AUDIT)/i.test(
          k.name,
        )
      ) {
        files.push({ path: k.path, label: item.name });
      }
    }
  }
}

function projectNum(name, text) {
  const fromName = name.match(/project[-_]?(\d)/i);
  if (fromName) return Number(fromName[1]);
  const fromText =
    text.match(/Project\s*([123])/i) || text.match(/phase-1-project-(\d)/i);
  return fromText ? Number(fromText[1]) : 0;
}

function extractUrl(text) {
  const labeled = text.match(
    /(?:Production URL|Live URL|Deploy(?:ed)?(?: URL)?|App URL)\s*[:\-]?\s*\n?\s*(https?:\/\/[^\s)\]]+)/i,
  );
  if (labeled) return labeled[1].replace(/[.,;]+$/, "");
  const vercel = text.match(
    /https?:\/\/[\w.-]+\.vercel\.app\/?[\w\-./?#=%]*/i,
  );
  if (vercel) return vercel[0].replace(/[.,;]+$/, "");
  return "";
}

function extractRepo(text) {
  const m = text.match(/https?:\/\/github\.com\/[\w.-]+\/[\w.-]+/i);
  return m
    ? m[0]
        .replace(/[.,;]+$/, "")
        .replace(/\.git$/, "")
    : "";
}

function extractTitle(text, n) {
  const bold = text.match(/\*\*([^*]{3,80})\*\*/);
  if (bold && !/stack|repo|baseline|auth|production|url/i.test(bold[1])) {
    return bold[1].trim();
  }
  return PROJECT_TITLES[n] || "Cohort project";
}

function extractSummary(text, n) {
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  for (const line of lines.slice(1, 14)) {
    if (
      line.startsWith("#") ||
      line.startsWith("http") ||
      line.startsWith("!") ||
      line.startsWith("|") ||
      line.startsWith("```")
    ) {
      continue;
    }
    if (line.length > 35 && line.length < 240) {
      return line
        .replace(/^[-*]\s*/, "")
        .replace(/\*\*/g, "")
        .slice(0, 200);
    }
  }
  return `Summer Pilot 2026 — Project ${n} submission from the cohort program.`;
}

const DENY_HANDLES = new Set(
  [
    "agents",
    "readme",
    "pr_body",
    "submission_checklist",
    "checklist",
    "design-spec",
    "design_spec",
    "supabase",
    "mentions",
    "conexus",
    "lnq",
    "http",
    "https",
    "vercel",
    "github",
    "openai",
    "nextjs",
    "typescript",
    "firebase",
    "native",
    "null",
    "only",
    "plan",
    "true",
    "false",
    "admin",
    "user",
    "users",
  ].map((h) => h.toLowerCase()),
);

function handleFromName(name) {
  let base = name
    .split("/")
    .pop()
    .replace(/\.(md|txt)$/i, "");
  base = base.replace(/-project-\d.*$/i, "").replace(/_project_\d.*$/i, "");
  base = base.replace(/-create$/i, "").replace(/-creator$/i, "");
  base = base.replace(/-dotcom$/i, "");
  if (/^rogersuperbuilderalpha/i.test(base)) return "rogerSuperBuilderAlpha";
  if (/^mitchelldante99/i.test(base)) return "mitchelldante99";
  if (/^jiaxinaspenlin/i.test(base)) return "jiaxinaspenlin";
  if (/^celiciakitty/i.test(base)) return "celiciakitty";
  if (/^godwinkamau/i.test(base)) return "godwinkamau";
  if (/^lorra-v/i.test(base)) return "lorra-v";
  if (/^jayyyw34/i.test(base)) return "jayyyw34";
  if (/^kiaracaesar5627/i.test(base)) return "kiaracaesar5627";
  if (/^nikjain15/i.test(base)) return "nikjain15";
  return base;
}

function handleFromPath(path) {
  const parts = path.split("/");
  const file = parts[parts.length - 1];
  const parent = parts.length > 2 ? parts[parts.length - 2] : "";
  // Prefer folder stem when submission is nested: submissions/<handle>/notes.md
  if (parent && parent !== "submissions") {
    const fromParent = handleFromName(`${parent}.md`);
    if (fromParent && !/^[\d._-]+$/.test(fromParent)) return fromParent;
  }
  return handleFromName(file);
}

function handleFromText(text, path, label) {
  const fromFile = handleFromPath(label || path);
  const title = text.match(
    /^#\s+.*?(?:submission|project).*?@([\w][\w-]{1,39})/im,
  );
  if (title?.[1]) {
    const candidate = title[1];
    const cleanCandidate = candidate
      .replace(/-create$/i, "")
      .replace(/-creator$/i, "");
    if (
      !DENY_HANDLES.has(candidate.toLowerCase()) &&
      (candidate.toLowerCase() === fromFile.toLowerCase() ||
        cleanCandidate.toLowerCase() === fromFile.toLowerCase())
    ) {
      return cleanCandidate;
    }
  }
  return fromFile;
}

function displayNameFromHandle(handle) {
  return handle
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

const byHandle = new Map();

function ensure(handle) {
  const h = handle.replace(/^@/, "");
  const key = h.toLowerCase();
  if (!byHandle.has(key)) {
    byHandle.set(key, {
      handle: `@${h}`,
      displayName: displayNameFromHandle(h),
      projects: [],
    });
  }
  return byHandle.get(key);
}

const skipMeta =
  /-(p2-learning|p2-oss|p2-venture|unification)(\.|$)/i;

for (const entry of files) {
  const path = entry.path;
  const label = entry.label;
  if (skipMeta.test(label)) continue;

  let text = "";
  try {
    const b64 = gh(
      `api repos/rogerSuperBuilderAlpha/hult-cohort-program/contents/${path} --jq .content`,
    ).trim();
    text = Buffer.from(b64.replace(/\n/g, ""), "base64").toString("utf8");
  } catch (err) {
    console.error("skip", path, err.message);
    continue;
  }

  const handle = handleFromText(text, path, label);
  if (!handle || handle.length < 2) continue;
  if (DENY_HANDLES.has(handle.toLowerCase())) continue;
  if (/^(agents|readme|pr_body|submission|design)/i.test(handle)) continue;

  const n = projectNum(label, text);
  if (!n) continue;

  const url = extractUrl(text);
  const repo = extractRepo(text);
  const person = ensure(handle);
  const idKey = `${handle.toLowerCase()}-p${n}`;
  if (person.projects.some((p) => p.idKey === idKey)) continue;

  person.projects.push({
    idKey,
    weekOrder: n,
    title: extractTitle(text, n).slice(0, 80),
    summary: extractSummary(text, n),
    link: url || repo || "",
    submission: label,
  });
}

const people = [...byHandle.values()]
  .filter((p) => p.projects.length > 0)
  .sort((a, b) => a.handle.localeCompare(b.handle));

for (const p of people) {
  p.projects.sort((a, b) => a.weekOrder - b.weekOrder);
}

// Banterfolio (this app) is kureen-cyber's Project 3 public showcase.
const kureen = byHandle.get("kureen-cyber");
if (kureen && !kureen.projects.some((p) => p.weekOrder === 3)) {
  kureen.projects.push({
    idKey: "kureen-cyber-p3",
    weekOrder: 3,
    title: "Banterfolio",
    summary:
      "Project 3 — vibe marketing showcase for the cohort: profiles, partners, and Studio.",
    link: "https://banterfolio.vercel.app/",
    submission: "kureen-cyber-project-3 (Banterfolio)",
  });
  kureen.projects.sort((a, b) => a.weekOrder - b.weekOrder);
}

writeFileSync(
  new URL("./cohort-raw.json", import.meta.url),
  JSON.stringify(people, null, 2),
);

function padProjects(projects) {
  const slots = [...projects];
  while (slots.length < 3) {
    slots.push({
      idKey: `empty-${slots.length}`,
      weekOrder: slots.length + 1,
      title: "",
      summary: "",
      link: "",
      submission: "",
    });
  }
  return slots.slice(0, Math.max(3, projects.length));
}

const now = "2026-08-02T20:00:00.000Z";
const seedProfiles = people.map((person, index) => {
  const id = uuidFrom(`banterfolio-profile:${person.handle.toLowerCase()}`);
  const projects = padProjects(person.projects).map((project) => ({
    id: uuidFrom(`banterfolio-project:${person.handle}:${project.idKey}`),
    title: project.title,
    summary: project.summary,
    link: project.link,
    coverDataUrl: null,
  }));

  const hasLinks = person.projects.some((p) => p.link);
  return {
    id,
    displayName: person.displayName,
    handle: person.handle,
    tagline: hasLinks
      ? "Cohort builder — GitHub-visible proof from the Hult pilot."
      : "Cohort builder — submission on file in hult-cohort-program.",
    videoDataUrl: null,
    status: hasLinks ? "ready" : "draft",
    isPublic: true,
    projects,
    createdAt: now,
    updatedAt: now,
    _meta: {
      submissionCount: person.projects.length,
      submissions: person.projects.map((p) => p.submission).filter(Boolean),
    },
  };
});

const ts = `import type { ShowcaseProfile } from "@/lib/showcase-types";

/**
 * Real cohort handles + projects parsed from
 * rogerSuperBuilderAlpha/hult-cohort-program/submissions
 * (Project 1 / 2 / 3 and prior assignment files).
 * Regenerate: node scripts/build-cohort-from-submissions.mjs
 */
export const COHORT_SEED_PROFILES: ShowcaseProfile[] = ${JSON.stringify(
  seedProfiles.map(({ _meta, ...rest }) => rest),
  null,
  2,
)};

export type PmStatusItem = {
  project: string;
  week: number;
  status: "shipped" | "in-review" | "active";
  detail: string;
};

export const PM_STATUS_SNAPSHOT: PmStatusItem[] = [
  {
    project: "Personal / PM platforms",
    week: 1,
    status: "shipped",
    detail: "Project 1 submissions live across the cohort roster.",
  },
  {
    project: "Communications apps",
    week: 2,
    status: "shipped",
    detail: "Project 2 deploy links + repos in public profiles.",
  },
  {
    project: "Public showcase / vibe marketing",
    week: 3,
    status: "in-review",
    detail: "Review-week showcase — Banterfolio + partner intros.",
  },
  {
    project: "Hiring readiness",
    week: 4,
    status: "active",
    detail: "Partners request intros; creators track interest in Studio.",
  },
];

export const COHORT_SOURCE =
  "https://github.com/rogerSuperBuilderAlpha/hult-cohort-program/tree/main/submissions";
`;

writeFileSync(
  new URL("../src/lib/cohort-seed.ts", import.meta.url),
  ts,
);

console.log(
  `Wrote ${seedProfiles.length} profiles from ${files.length} submission docs.`,
);
console.log(
  seedProfiles
    .slice(0, 8)
    .map((p) => `${p.handle} (${p.projects.filter((x) => x.title).length} projects)`)
    .join("\n"),
);
