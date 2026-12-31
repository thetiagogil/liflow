import type { Medicine, Pain, Workout } from "../../records/domain/record";
import type { Weight } from "../../weight/domain/weight";
import type { Night } from "./night";

export const mealNames = ["breakfast", "lunch", "snack", "dinner"] as const;

export type MealName = (typeof mealNames)[number];

export type Meals = Partial<Record<MealName, string>>;

/** Everything a person logged on one day. */
export type BodyDay = {
  weight?: Weight;
  /** The last weight before this day. */
  weightBefore?: Weight;
  night?: Night;
  meals: Meals;
  workouts: Workout[];
  pains: Pain[];
  medicines: Medicine[];
};
