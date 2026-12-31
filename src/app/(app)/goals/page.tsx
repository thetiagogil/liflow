import { GoalsPage } from "@/features/goals/components/goals-page";
import { readGoals } from "@/features/goals/server/goals";
import { readHabits } from "@/features/goals/server/habits";
import { modules } from "@/features/shell/domain/modules";
import { today } from "@/shared/utils/date";

export default async function GoalsRoute() {
  const day = today();
  const [goals, habits] = await Promise.all([readGoals(), readHabits(day)]);

  return (
    <GoalsPage
      today={day}
      goals={goals}
      habits={habits}
      modules={modules.map(({ name, colour }) => ({ name, colour }))}
    />
  );
}
