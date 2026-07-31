export const COHORT = {
  name: "Banterfolio Cohort",
  timeframe: "One week per project",
  thesis:
    "Ship four real products — one each week — and prove that AI-accelerated, hands-on learning builds builders who finish.",
  outcomes: [
    "Resilience under a hard weekly clock",
    "Perseverance through ambiguity",
    "Hands-on practice over slide decks",
    "AI used to optimize learning and ship faster",
  ],
  projects: [
    {
      weekOrder: 1,
      title: "Personal websites",
      focus: "Identity & presence",
      summary:
        "Week one: each creator shipped a personal site — story, proof, and a public home for their work.",
    },
    {
      weekOrder: 2,
      title: "Project management app",
      focus: "Coordination",
      summary:
        "Week two: a tool to plan, track, and close work — built for the chaos of a real sprint.",
    },
    {
      weekOrder: 3,
      title: "Communications app",
      focus: "Connection",
      summary:
        "Week three: messaging and updates that keep a cohort aligned when everything moves at once.",
    },
    {
      weekOrder: 4,
      title: "Vibe marketing app",
      focus: "Signal",
      summary:
        "Week four: Banterfolio — the showcase layer that turns shipped work into a brand story others can feel.",
    },
  ],
} as const;
