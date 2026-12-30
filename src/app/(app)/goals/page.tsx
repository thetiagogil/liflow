import { GoalsPage } from "@/features/goals/components/goals-page";
import { readGoals } from "@/features/goals/server/goals";
import { modules } from "@/features/shell/domain/modules";
import { today } from "@/shared/utils/date";

export default async function GoalsRoute() {
  return (
    <GoalsPage
      today={today()}
      goals={await readGoals()}
      modules={modules.map(({ name, colour }) => ({ name, colour }))}
    />
  );
}
