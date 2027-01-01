import { GoalsPage } from "@/features/goals/components/goals-page";
import { readGoals } from "@/features/goals/server/goals";
import { readAreas } from "@/features/shell/server/modules";
import { today } from "@/shared/utils/date";

export default async function GoalsRoute() {
  const [goals, modules] = await Promise.all([readGoals(), readAreas()]);

  return <GoalsPage today={today()} goals={goals} modules={modules} />;
}
