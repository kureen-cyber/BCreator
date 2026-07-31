export type FocusGenre = {
  id: string;
  label: string;
  blurb: string;
  /** YouTube video id for a long focus mix (embed). */
  youtubeId: string;
};

export const FOCUS_GENRES: FocusGenre[] = [
  {
    id: "deep-work",
    label: "Deep work",
    blurb: "Steady ambient focus for long locking-in sessions.",
    youtubeId: "lTRiuFIWV54",
  },
  {
    id: "lofi",
    label: "Lo-fi beats",
    blurb: "Soft loops that keep your hands on the keyboard.",
    youtubeId: "jfKfPfyJRdk",
  },
  {
    id: "techno",
    label: "Techno",
    blurb: "Driving techno energy when you need pace.",
    youtubeId: "K4DyBUG242c",
  },
  {
    id: "synthwave",
    label: "Synthwave",
    blurb: "Neon pulse for late-night shipping.",
    youtubeId: "4xDzrJKXOOY",
  },
  {
    id: "classical",
    label: "Classical focus",
    blurb: "Structured themes for deep concentration.",
    youtubeId: "jgpJVI3-Pak",
  },
  {
    id: "nature",
    label: "Nature + rain",
    blurb: "Rain and atmosphere when silence is too loud.",
    youtubeId: "mPZkdNFkN9A",
  },
];

/** YouTube volume scale 0–100 — kept low for site-wide background play. */
export const FOCUS_MUSIC_VOLUME = 28;

export const DEFAULT_FOCUS_GENRE_ID = "deep-work";

export function getFocusGenre(id: string | null | undefined) {
  return (
    FOCUS_GENRES.find((g) => g.id === id) ??
    FOCUS_GENRES.find((g) => g.id === DEFAULT_FOCUS_GENRE_ID) ??
    FOCUS_GENRES[0]
  );
}
