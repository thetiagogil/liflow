import { HabitsPage } from "@/features/goals/components/habits-page";
import { readHabits } from "@/features/goals/server/habits";
import { readAreas } from "@/features/shell/server/modules";
import { today } from "@/shared/utils/date";

export default async function HabitsRoute() {
  const day = today();
  const [habits, modules] = await Promise.all([readHabits(day), readAreas()]);

  return <HabitsPage today={day} habits={habits} modules={modules} />;
}
