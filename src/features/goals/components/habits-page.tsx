import { useTranslations } from "next-intl";
import { CardGrid } from "@/shared/components/card-grid";
import { EmptyMessage } from "@/shared/components/empty-message";
import { PageHeader } from "@/shared/components/page-header";
import type { Habit } from "../domain/habit";
import { AddHabit } from "./add-habit";
import type { Areas } from "./area-field";
import { HabitCard } from "./habit-card";

type HabitsPageProps = {
  /** Such as "2026-12-30". */
  today: string;
  habits: Habit[];
  modules: Areas;
};

/** Hábitos: what did I do this week? */
export function HabitsPage({ today, habits, modules }: HabitsPageProps) {
  const t = useTranslations("goals.habits");

  return (
    <div>
      <PageHeader title={t("title")} actions={<AddHabit modules={modules} />} />
      {habits.length > 0 ? (
        <CardGrid>
          {habits.map((habit) => (
            <HabitCard key={habit.id} {...{ habit, today, modules }} />
          ))}
        </CardGrid>
      ) : (
        <EmptyMessage boxed title={t("emptyTitle")} detail={t("emptyDetail")} />
      )}
    </div>
  );
}
