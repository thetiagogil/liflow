import { readTracks } from "@/modules/body/agreement/server/agreement";
import { readNights } from "@/modules/body/day/server/day";
import { HealthPage } from "@/modules/body/health/components/health-page";
import {
  readMedicines,
  readPains,
} from "@/modules/body/records/server/records";
import { addDays, readDayName, today, weekStart } from "@/shared/utils/date";

export default async function HealthRoute({
  searchParams,
}: PageProps<"/body/health">) {
  const now = today();
  const day = readDayName((await searchParams).day, now);
  const monday = weekStart(day);
  // With the week before, to compare.
  const from = addDays(monday, -7);
  const to = addDays(monday, 6);
  const [tracks, nights, pains, medicines] = await Promise.all([
    readTracks(),
    readNights(from, to),
    readPains(from, to),
    readMedicines(from, to),
  ]);

  return (
    <HealthPage {...{ today: now, day, tracks, nights, pains, medicines }} />
  );
}
