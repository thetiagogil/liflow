import { readWorkouts } from "@/modules/body/records/server/records";
import { WorkoutsPage } from "@/modules/body/workouts/components/workouts-page";
import { addDays, today, weekStart } from "@/shared/utils/date";

/** This week and the 11 before. Older ones are on their day. */
const daysBefore = 11 * 7;

export default async function WorkoutsRoute() {
  const day = today();
  const from = addDays(weekStart(day), -daysBefore);

  return <WorkoutsPage today={day} workouts={await readWorkouts(from, day)} />;
}
