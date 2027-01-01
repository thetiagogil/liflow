import { GoalsPage } from "@/features/goals/components/goals-page";
import { readGoals } from "@/features/goals/server/goals";
import { readHabits } from "@/features/goals/server/habits";
import { readAreas } from "@/features/shell/server/modules";
import { today } from "@/shared/utils/date";

export default async function GoalsRoute() {
  const day = today();
  const [goals, habits, modules] = await Promise.all([
    readGoals(),
    readHabits(day),
    readAreas(),
  ]);

  return (
    <GoalsPage today={day} goals={goals} habits={habits} modules={modules} />
  );
}
