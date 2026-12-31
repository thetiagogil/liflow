/** What is kept for years, instead of logged each day. Each is a table. */
export const careKinds = ["appointments", "vaccines"] as const;

export type CareKind = (typeof careKinds)[number];

type CareBase = { id: string; day: string; name: string; note: string };

/** `name` is who it is with, and `time` is empty when it is not known. */
export type Appointment = CareBase & {
  kind: "appointments";
  time: string;
  place: string;
};

/** `day` is when it was taken, and `nextDay` when the next dose is due. */
export type Vaccine = CareBase & { kind: "vaccines"; nextDay: string | null };

export type CareRecord = Appointment | Vaccine;

/** The appointments still to come, the next one first, and the ones before. */
export function splitAppointments(all: Appointment[], today: string) {
  const order = ({ day, time }: Appointment) => `${day} ${time}`;
  const sorted = all.toSorted((a, b) => order(a).localeCompare(order(b)));

  return {
    coming: sorted.filter(({ day }) => day >= today),
    past: sorted.filter(({ day }) => day < today).reverse(),
  };
}

/** The first of each name, however it is written. */
export function pickNewest<One extends { name: string }>(
  newestFirst: One[],
): One[] {
  const names = new Map<string, One>();
  for (const one of newestFirst) {
    const name = one.name.toLowerCase();
    if (!names.has(name)) names.set(name, one);
  }

  return [...names.values()];
}

/**
 * The next dose of each vaccine, the nearest first. Only the last one taken
 * counts, so a dose that was taken since is not asked for again.
 */
export function findNextDoses(newestFirst: Vaccine[]) {
  return pickNewest(newestFirst)
    .flatMap((vaccine) =>
      vaccine.nextDay ? [{ ...vaccine, nextDay: vaccine.nextDay }] : [],
    )
    .sort((a, b) => a.nextDay.localeCompare(b.nextDay));
}
