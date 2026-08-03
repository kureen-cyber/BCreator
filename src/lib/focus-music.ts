export type FocusGenre = {
  id: string;
  label: string;
  blurb: string;
  /** YouTube video id for a long focus mix (embed). */
  youtubeId: string;
  /** Skip spoken/logo intros — jump to where the music begins. */
  startSeconds: number;
};

export const FOCUS_GENRES: FocusGenre[] = [
  {
    id: "deep-work",
    label: "Deep work",
    blurb: "Steady ambient focus for long locking-in sessions.",
    youtubeId: "lTRiuFIWV54",
    // Skip the opening bumper / spoken bed before the focus loop.
    startSeconds: 18,
  },
  {
    id: "lofi",
    label: "Lo-fi beats",
    blurb: "Soft loops that keep your hands on the keyboard.",
    youtubeId: "jfKfPfyJRdk",
    // Lofi Girl live often has a short station bumper before the beat bed.
    startSeconds: 8,
  },  {
    id: "techno",
    label: "Techno",
    blurb: "Driving techno energy when you need pace.",
    youtubeId: "K4DyBUG242c",
    startSeconds: 12,
  },
  {
    id: "synthwave",
    label: "Synthwave",
    blurb: "Neon pulse for late-night shipping.",
    youtubeId: "4xDzrJKXOOY",
    startSeconds: 10,
  },
  {
    id: "classical",
    label: "Classical focus",
    blurb: "Structured themes for deep concentration.",
    youtubeId: "jgpJVI3-Pak",
    startSeconds: 5,
  },
  {
    id: "nature",
    label: "Nature + rain",
    blurb: "Rain and atmosphere when silence is too loud.",
    youtubeId: "mPZkdNFkN9A",
    startSeconds: 0,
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
