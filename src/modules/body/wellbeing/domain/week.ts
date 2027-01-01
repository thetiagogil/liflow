import { countSleep, type Night } from "../../day/domain/night";
import type { Pain } from "../../records/domain/record";

/** The minutes of a usual night, or null without any. */
export function averageSleep(nights: Night[]): number | null {
  return average(nights.map(countSleep).filter((minutes) => minutes !== null));
}

/** How rested a person usually felt, from 1 to 5, or null. */
export function averageRest(nights: Night[]): number | null {
  return average(
    nights.filter(({ rested }) => rested).map(({ rested }) => Number(rested)),
  );
}

/** Several pains on the same day are one day. A 0 says that nothing hurt. */
export function countPainDays(pains: Pain[]): number {
  return new Set(pains.filter(({ score }) => score > 0).map(({ day }) => day))
    .size;
}

function average(numbers: number[]) {
  if (numbers.length === 0) return null;

  return numbers.reduce((sum, one) => sum + one, 0) / numbers.length;
}
