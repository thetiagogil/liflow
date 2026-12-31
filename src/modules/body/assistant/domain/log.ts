import { z } from "zod";
import { today } from "@/shared/utils/date";
import { mealNames } from "../../day/domain/day";

/*
 * A log as an assistant writes it. The descriptions are for the assistant, so
 * they are in English. The names of the tracks are the ones of the database.
 */

const day = z.iso
  .date()
  .refine((day) => day <= today(), "The day can't be after today.")
  .describe("Such as 2026-12-30, in the time of Portugal. Never after today.");
const hour = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
  .describe("Such as 23:30");
const id = z.uuid().describe("The id that read_logs gives");
const name = z.string().trim().min(1).max(60);
const note = z.string().trim().max(500).default("");
const meal = z.enum(mealNames);

const weight = z.object({
  track: z.literal("weight"),
  day,
  kilos: z.number().min(20).max(400),
});
const sleep = z
  .object({
    track: z.literal("sleep"),
    day: day.describe("The day the person woke up"),
    bedAt: hour.optional(),
    wokeAt: hour.optional(),
    rested: z
      .int()
      .min(1)
      .max(5)
      .optional()
      .describe("How rested they felt, 5 being the best"),
  })
  .refine(
    ({ bedAt, wokeAt, rested }) => bedAt || wokeAt || rested,
    "A night needs an hour or how rested they felt.",
  );
const food = z.object({
  track: z.literal("food"),
  day,
  meal,
  eaten: z.string().trim().min(1).max(200),
});
const workout = z.object({
  track: z.literal("workouts"),
  day,
  name,
  minutes: z.int().min(1).max(1440),
  note: note.describe("Such as the exercises"),
});
const pain = z.object({
  track: z.literal("pains"),
  day,
  name: name.describe("Where it hurts"),
  score: z.int().min(0).max(10),
  note,
});
const medicine = z.object({
  track: z.literal("medicines"),
  day,
  name,
  takenAt: hour,
  note,
});

const list = <Log extends z.ZodType>(log: Log) =>
  z.object({ logs: z.array(log).min(1).max(50) });

export const newLogs = list(
  z.discriminatedUnion("track", [weight, sleep, food, workout, pain, medicine]),
);

export const changedLogs = list(
  z.discriminatedUnion("track", [
    weight,
    sleep,
    food,
    workout.extend({ id }),
    pain.extend({ id }),
    medicine.extend({ id }),
  ]),
);

export const deletedLogs = list(
  z.discriminatedUnion("track", [
    z.object({ track: z.enum(["weight", "sleep"]), day }),
    z.object({ track: z.literal("food"), day, meal }),
    z.object({ track: z.enum(["workouts", "pains", "medicines"]), id }),
  ]),
);

const mostDays = 31;

export const period = z
  .object({
    from: z.iso.date().describe("The first day, such as 2026-12-01"),
    to: z.iso.date().describe("The last day, at most 31 days in all"),
  })
  .refine(({ from, to }) => {
    const days = (Date.parse(to) - Date.parse(from)) / 86_400_000 + 1;
    return days >= 1 && days <= mostDays;
  }, `Ask for 1 to ${mostDays} days.`);

type Values = Record<string, unknown>;

/** The names of the database, for what has another name here. */
const columns = {
  bedAt: "bed_at",
  wokeAt: "woke_at",
  takenAt: "taken_at",
} as const;

/** What an assistant wrote, as the database keeps it. */
export function toRow({ kilos, ...log }: Values): Values {
  const row = Object.fromEntries(
    Object.entries(log).map(([key, value]) => [
      columns[key as keyof typeof columns] ?? key,
      value,
    ]),
  );

  // The app shows one decimal, so no more are kept.
  return typeof kilos === "number"
    ? { ...row, grams: Math.round(kilos * 10) * 100 }
    : row;
}

/** What the database keeps, as an assistant reads it. */
export function fromRow({ grams, ...row }: Values): Values {
  const log = { ...row };
  for (const [key, column] of Object.entries(columns)) {
    if (!(column in log)) continue;
    // "23:30:00" becomes "23:30".
    const hour = log[column];
    log[key] = typeof hour === "string" ? hour.slice(0, 5) : null;
    delete log[column];
  }

  return typeof grams === "number" ? { ...log, kilos: grams / 1000 } : log;
}
