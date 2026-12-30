import { notFound } from "next/navigation";
import { z } from "zod";
import { GoalPage } from "@/features/goals/components/goal-page";
import { readGoalMoves, readGoals } from "@/features/goals/server/goals";
import { modules } from "@/features/shell/domain/modules";
import { today } from "@/shared/utils/date";

export default async function GoalRoute({ params }: PageProps<"/goals/[id]">) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  const [goals, moves] = await Promise.all([readGoals(), readGoalMoves(id)]);
  const goal = goals.find((one) => one.id === id);
  if (!goal) notFound();

  return (
    <GoalPage
      today={today()}
      goal={goal}
      moves={moves}
      modules={modules.map(({ name, colour }) => ({ name, colour }))}
    />
  );
}
