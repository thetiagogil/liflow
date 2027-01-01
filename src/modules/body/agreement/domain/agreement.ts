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
export const textVersion = 3;

/** The first text that has the weekly plan. */
export const planTextVersion = 2;

/** The first text that has appointments and vaccines. */
export const careTextVersion = 3;

/** The two modules that share the agreement, and what is logged in each. */
const moduleTracks = {
  fitness: ["weight", "food", "workouts"],
  health: ["sleep", "pains", "medicines"],
} as const satisfies Record<string, Track[]>;

export type BodyModule = keyof typeof moduleTracks;

/** What a person logs in one of the two modules. */
export function pickTracks(tracks: Track[], module: BodyModule): Track[] {
  const own: readonly Track[] = moduleTracks[module];

  return tracks.filter((track) => own.includes(track));
}

export type Agreement = {
  /** Such as "2026-12-30". */
  agreedOn: string;
  textVersion: number;
  tracks: Track[];
};

const pageTracks: Record<string, Track[]> = {
  "/fitness/plan": [...trackNames],
  "/fitness/weight": ["weight"],
  "/fitness/food": ["food"],
  "/fitness/workouts": ["workouts"],
  "/health/wellbeing": ["sleep", "pains", "medicines"],
  "/health/appointments": [...trackNames],
  "/health/vaccines": [...trackNames],
};

/** The pages with nothing to show. Before the yes, that is all but the first. */
export function findHiddenPages(tracks: Track[]): string[] {
  return Object.entries(pageTracks)
    .filter(([, needed]) => !needed.some((track) => tracks.includes(track)))
    .map(([page]) => page);
}
