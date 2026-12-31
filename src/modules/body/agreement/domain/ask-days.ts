import { findWeekday, weekdays } from "@/shared/utils/date";
import { trackNames, type Track } from "./agreement";

type Weekday = (typeof weekdays)[number];

/** On which days Início asks for each thing. None is only when it happens. */
export type AskDays = Record<Track, Weekday[]>;

/** What a person starts with. The database has the same days. */
export const firstAskDays: AskDays = {
  weight: ["mon", "wed", "fri"],
  sleep: [...weekdays],
  food: [...weekdays],
  workouts: [],
  pains: [],
  medicines: [],
};

/** How the form and the database write one, such as "weight-mon". */
export function nameAskDay(track: Track, weekday: Weekday) {
  return `${track}-${weekday}` as const;
}

export const askDayNames = trackNames.flatMap((track) =>
  weekdays.map((weekday) => nameAskDay(track, weekday)),
);

export function readAskDays(names: string[]): AskDays {
  const read = (track: Track) =>
    weekdays.filter((weekday) => names.includes(nameAskDay(track, weekday)));

  return {
    weight: read("weight"),
    sleep: read("sleep"),
    food: read("food"),
    workouts: read("workouts"),
    pains: read("pains"),
    medicines: read("medicines"),
  };
}

type Asked = {
  /** Such as "2026-12-30". */
  day: string;
  tracks: Track[];
  askDays: AskDays;
  /** What the day already has. */
  logged: Track[];
};

/** What is still to log on a day, in the order of the page of the day. */
export function findDue({ day, tracks, askDays, logged }: Asked): Track[] {
  const weekday = findWeekday(day);

  return trackNames.filter(
    (track) =>
      tracks.includes(track) &&
      askDays[track].includes(weekday) &&
      !logged.includes(track),
  );
}
