import { addDays, readDayName, today, weekStart } from "@/shared/utils/date";
import { pickTracks, type BodyModule } from "../../agreement/domain/agreement";
import { readTracks } from "../../agreement/server/agreement";
import { readDay, readLoggedDays } from "../server/day";
import { DayPage } from "./day-page";

type DayRouteProps = {
  module: BodyModule;
  /** What the address says, if anything. */
  day: unknown;
};

/** Reads the day on screen for the first page of one of the two modules. */
export async function DayRoute({ module, day: name }: DayRouteProps) {
  const now = today();
  const day = readDayName(name, now);
  const monday = weekStart(day);
  const tracks = pickTracks(await readTracks(), module);
  const [logged, done] = await Promise.all([
    readDay(day),
    readLoggedDays(monday, addDays(monday, 6), tracks),
  ]);

  return (
    <DayPage
      // The fields of one day never stay on another.
      key={day}
      today={now}
      page={`/${module}`}
      {...{ day, logged, done, tracks }}
    />
  );
}
