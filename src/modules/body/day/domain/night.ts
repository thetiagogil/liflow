/** A night, on the day the person woke up. An hour is a text such as "23:30". */
export type Night = {
  bedAt: string;
  wokeAt: string;
  /** From 1 to 5, or empty. */
  rested: string;
};

export const emptyNight: Night = { bedAt: "", wokeAt: "", rested: "" };

/** How many minutes a night had, or null without both hours. */
export function countSleep({
  bedAt,
  wokeAt,
}: Pick<Night, "bedAt" | "wokeAt">): number | null {
  if (!bedAt || !wokeAt) return null;
  const minutes = readMinutes(wokeAt) - readMinutes(bedAt);

  // It went past midnight.
  return minutes < 0 ? minutes + 24 * 60 : minutes;
}

function readMinutes(hour: string) {
  return Number(hour.slice(0, 2)) * 60 + Number(hour.slice(3, 5));
}
