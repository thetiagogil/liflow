import type { Track } from "../../agreement/domain/agreement";

/** What can happen several times on the same day. Each is a table. */
export const recordKinds = [
  "workouts",
  "pains",
  "medicines",
] as const satisfies Track[];

export type RecordKind = (typeof recordKinds)[number];

type RecordBase = { id: string; day: string; name: string; note: string };

export type Workout = RecordBase & { kind: "workouts"; minutes: number };
/** `name` is where it hurts, and `score` goes from 0 to 10. */
export type Pain = RecordBase & { kind: "pains"; score: number };
/** `time` is when it was taken, such as "09:00". */
export type Medicine = RecordBase & { kind: "medicines"; time: string };

export type BodyRecord = Workout | Pain | Medicine;
