import { readTracks } from "@/modules/body/agreement/server/agreement";
import { DayPage } from "@/modules/body/day/components/day-page";
import { readDay, readLoggedDays } from "@/modules/body/day/server/day";
import { addDays, readDayName, today, weekStart } from "@/shared/utils/date";

export default async function BodyRoute({ searchParams }: PageProps<"/body">) {
  const now = today();
  const day = readDayName((await searchParams).day, now);
  const monday = weekStart(day);
  const [tracks, logged, done] = await Promise.all([
    readTracks(),
    readDay(day),
    readLoggedDays(monday, addDays(monday, 6)),
  ]);

  return (
    <DayPage
      // The fields of one day never stay on another.
      key={day}
      today={now}
      day={day}
      logged={logged}
      done={done}
      tracks={tracks}
    />
  );
}
