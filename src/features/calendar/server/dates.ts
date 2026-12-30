import type { AppModule } from "@/shared/module";
import { readGoalDates } from "@/features/goals/server/goals";
import type { CalendarItem } from "../domain/month";

/** Everything with a date between two days: what each module gives, and goals. */
export async function readDates(
  modules: Pick<AppModule, "colour" | "loadDates">[],
  firstDay: string,
  lastDay: string,
): Promise<CalendarItem[]> {
  const [goals, ...others] = await Promise.all([
    readGoalDates(firstDay, lastDay),
    ...modules.map(async ({ colour, loadDates }) =>
      ((await loadDates?.(firstDay, lastDay)) ?? []).map((item) => ({
        ...item,
        module: colour,
      })),
    ),
  ]);

  return [
    ...others.flat(),
    ...goals.map((item) => ({ ...item, module: null })),
  ];
}
