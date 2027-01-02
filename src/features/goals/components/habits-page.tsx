import { useTranslations } from "next-intl";
import { Card } from "@/shared/components/card";
import { EmptyMessage } from "@/shared/components/empty-message";
import { PageHeader } from "@/shared/components/page-header";
import type { Habit } from "../domain/habit";
import { AddHabit } from "./add-habit";
import type { Areas } from "./area-field";
import { HabitRow } from "./habit-row";

type HabitsPageProps = {
  /** Such as "2026-12-30". */
  today: string;
  habits: Habit[];
  modules: Areas;
};

/** Hábitos: what did I do this week? */
export function HabitsPage({ today, habits, modules }: HabitsPageProps) {
  const t = useTranslations("goals.habits");
  const done = habits.reduce((sum, { days }) => sum + days.length, 0);
  const times = habits.reduce((sum, habit) => sum + habit.times, 0);

  return (
    <div>
      <PageHeader
        title={t("title")}
        actions={<AddHabit modules={modules} />}
        narrow
      />
      {habits.length > 0 ? (
        <Card
          title={t("week")}
          // With one habit, its row already says it.
          value={habits.length > 1 ? t("done", { done, times }) : undefined}
        >
          <ul>
            {habits.map((habit) => (
              <HabitRow key={habit.id} {...{ habit, today, modules }} />
            ))}
          </ul>
        </Card>
      ) : (
        <EmptyMessage boxed title={t("emptyTitle")} detail={t("emptyDetail")} />
      )}
    </div>
  );
}
