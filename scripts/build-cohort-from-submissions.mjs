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
  1: "Project Management App",
  2: "Communication App",
  3: "Cohort Vibe Marketing App",
};

const PROJECT_BLURBS = {
  1: "Week 1 — project management app from the Hult cohort sprint.",
  2: "Week 2 — communication app from the Hult cohort sprint.",
  3: "Week 3 — cohort vibe marketing / public showcase.",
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

function extractImages(text, repoUrl, submissionPath) {
  const found = [];
  const md = [...text.matchAll(/!\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)];
  for (const m of md) found.push(m[1]);
  const html = [...text.matchAll(/<img[^>]+src=["']([^"']+)["']/gi)];
  for (const m of html) found.push(m[1]);
  const bare = [
    ...text.matchAll(/https?:\/\/[^\s)"']+\.(?:png|jpe?g|webp|gif)(?:\?[^\s)"']*)?/gi),
  ];
  for (const m of bare) found.push(m[0]);

  const abs = [];
  for (const raw of found) {
    let src = raw.trim();
    if (!src || src.startsWith("data:")) continue;
    if (src.startsWith("./") || src.startsWith("../") || !/^https?:\/\//i.test(src)) {
      const clean = src.replace(/^\.\//, "");
      if (repoUrl) {
        // raw github for repo assets
        const repoPath = repoUrl.replace(/https?:\/\/github\.com\//i, "");
        abs.push(
          `https://raw.githubusercontent.com/${repoPath}/main/${clean}`,
        );
        abs.push(
          `https://raw.githubusercontent.com/${repoPath}/master/${clean}`,
        );
      }
      if (submissionPath) {
        const dir = submissionPath.includes("/")
          ? submissionPath.replace(/\/[^/]+$/, "")
          : `submissions/${submissionPath}`;
        abs.push(
          `https://raw.githubusercontent.com/rogerSuperBuilderAlpha/hult-cohort-program/main/${dir}/${clean}`,
        );
      }
      continue;
    }
    abs.push(src);
  }
  return [...new Set(abs)];
}

function coverFromDeploy(link) {
  if (!link || !/^https?:\/\//i.test(link)) return null;
  // Live screenshot of the shipped app — used when README has no image.
  return `https://image.thum.io/get/width/960/crop/540/noanimate/${link}`;
}

function cleanSummary(text, n) {
  const stripped = text
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/!\[[^\]]*\]\([^)]+\)/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const lines = stripped
    .split(/(?<=\.)\s+/)
    .map((l) => l.trim())
    .filter(
      (l) =>
        l.length > 40 &&
        l.length < 220 &&
        !/^https?:/i.test(l) &&
        !/^#/.test(l) &&
        !/^- \*\*/.test(l) &&
        !/submission - @/i.test(l) &&
        !/GET \/api/i.test(l),
    );
  return lines[0] || PROJECT_BLURBS[n] || PROJECT_TITLES[n];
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
  if (!n || n > 3) continue;

  const url = extractUrl(text);
  const repo = extractRepo(text);
  const images = extractImages(text, repo, path);
  const person = ensure(handle);
  const idKey = `${handle.toLowerCase()}-p${n}`;
  if (person.projects.some((p) => p.idKey === idKey)) continue;

  const cover =
    images.find((u) => /\.(png|jpe?g|webp|gif)(\?|$)/i.test(u)) ||
    coverFromDeploy(url) ||
    null;

  person.projects.push({
    idKey,
    weekOrder: n,
    title: PROJECT_TITLES[n],
    summary: cleanSummary(text, n).slice(0, 200),
    link: url || repo || "",
    coverUrl: cover,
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
    title: PROJECT_TITLES[3],
    summary: PROJECT_BLURBS[3],
    link: "https://banterfolio.vercel.app/",
    coverUrl: coverFromDeploy("https://banterfolio.vercel.app/"),
    submission: "kureen-cyber-project-3 (Banterfolio)",
  });
  kureen.projects.sort((a, b) => a.weekOrder - b.weekOrder);
}

writeFileSync(
  new URL("./cohort-raw.json", import.meta.url),
  JSON.stringify(people, null, 2),
);

/** Exactly three weekly slots — PM, Comms, Vibe Marketing. */
function normalizeWeekSlots(projects) {
  const byWeek = new Map(projects.map((p) => [p.weekOrder, p]));
  return [1, 2, 3].map((week) => {
    const existing = byWeek.get(week);
    if (existing) {
      return {
        ...existing,
        weekOrder: week,
        title: PROJECT_TITLES[week],
        summary: existing.summary || PROJECT_BLURBS[week],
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
      submission: "",
    };
  });
}

const now = "2026-08-03T16:00:00.000Z";
const seedProfiles = people.map((person) => {
  const id = uuidFrom(`banterfolio-profile:${person.handle.toLowerCase()}`);
  const projects = normalizeWeekSlots(person.projects).map((project) => ({
    id: uuidFrom(`banterfolio-project:${person.handle}:w${project.weekOrder}`),
    title: project.title,
    summary: project.summary,
    link: project.link,
    coverDataUrl: project.coverUrl,
  }));

  const shipped = person.projects.filter((p) => p.link);
  return {
    id,
    displayName: person.displayName,
    handle: person.handle,
    tagline: shipped.length
      ? `Cohort builder — ${shipped.length} weekly submission${shipped.length === 1 ? "" : "s"} with public proof.`
      : "Cohort builder — submission on file in hult-cohort-program.",
    videoDataUrl: null,
    status: shipped.length ? "ready" : "draft",
    isPublic: true,
    projects,
    createdAt: now,
    updatedAt: now,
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
  seedProfiles,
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
    project: "Project Management App",
    week: 1,
    status: "shipped",
    detail: "Week 1 PM apps live — deploy links on public profiles.",
  },
  {
    project: "Communication App",
    week: 2,
    status: "shipped",
    detail: "Week 2 comms apps shipped across the cohort roster.",
  },
  {
    project: "Cohort Vibe Marketing App",
    week: 3,
    status: "in-review",
    detail: "Week 3 Banterfolio showcase — partners request intros here.",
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
