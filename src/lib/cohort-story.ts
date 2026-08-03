export const COHORT = {
  name: "Banterfolio Cohort",
  timeframe: "One week per submission",
  thesis:
    "Ship three real products — one each week — and prove that AI-accelerated, hands-on learning builds builders who finish.",
  outcomes: [
    "Resilience under a hard weekly clock",
    "Perseverance through ambiguity",
    "Hands-on practice over slide decks",
    "AI used to optimize learning and ship faster",
  ],
  projects: [
    {
      weekOrder: 1,
      title: "Project Management App",
      focus: "Coordination",
      summary:
        "Week one: plan, track, and close work — a PM tool built for the chaos of a real sprint.",
    },
    {
      weekOrder: 2,
      title: "Communication App",
      focus: "Connection",
      summary:
        "Week two: messaging and updates that keep a cohort aligned when everything moves at once.",
    },
    {
      weekOrder: 3,
      title: "Cohort Vibe Marketing App",
      focus: "Signal",
      summary:
        "Week three: Banterfolio — the public showcase that turns shipped work into a brand story partners can feel.",
    },
  ],
} as const;

export const WEEK_PROJECT_TITLES = {
  1: "Project Management App",
  2: "Communication App",
  3: "Cohort Vibe Marketing App",
} as const;
