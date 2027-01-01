/** Everything a person can choose to log. The database has the same list. */
export const trackNames = [
  "weight",
  "sleep",
  "food",
  "workouts",
  "pains",
  "medicines",
] as const;

export type Track = (typeof trackNames)[number];

/** Goes up when what a person agrees to changes: `body.agreement` in pt.json. */
export const textVersion = 2;

/** The first text that has the weekly plan. */
export const planTextVersion = 2;

export type Agreement = {
  /** Such as "2026-12-30". */
  agreedOn: string;
  textVersion: number;
  tracks: Track[];
};

const pageTracks: Record<string, Track[]> = {
  "/body/plan": [...trackNames],
  "/body/weight": ["weight"],
  "/body/food": ["food"],
  "/body/workouts": ["workouts"],
  "/body/health": ["sleep", "pains", "medicines"],
};

/** The pages with nothing to show. Before the yes, that is all but the first. */
export function findHiddenPages(tracks: Track[]): string[] {
  return Object.entries(pageTracks)
    .filter(([, needed]) => !needed.some((track) => tracks.includes(track)))
    .map(([page]) => page);
}
