import { useTranslations } from "next-intl";
import { Card } from "@/shared/components/card";
import { addDays, weekdays, weekStart } from "@/shared/utils/date";
import { tickHabit } from "../actions/habits";
import { measureHabit, type Habit } from "../domain/habit";
import type { Areas } from "./area-field";
import { HabitDay } from "./habit-day";
import { HabitEditor } from "./habit-editor";

type HabitCardProps = {
  /** Such as "2026-12-30". */
  today: string;
  habit: Habit;
  modules: Areas;
};

/** A habit with the days of this week, which are ticked right there. */
export function HabitCard({ today, habit, modules }: HabitCardProps) {
  const t = useTranslations("goals.habits");
  const { id, name, times, days } = habit;
  const { streak } = measureHabit(habit, today);
  const monday = weekStart(today);

  return (
    <Card title={name} value={t("done", { done: days.length, times })}>
      <div className="flex flex-wrap justify-between gap-y-2">
        {weekdays.map((weekday, index) => {
          const day = addDays(monday, index);

          return (
            <HabitDay
              key={weekday}
              {...{ name, weekday }}
              isDone={days.includes(day)}
              isAhead={day > today}
              onTick={tickHabit.bind(null, id, day)}
            />
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="min-w-0 flex-1 basis-40 text-sm text-muted">
          {t("times", { count: times })}
          {streak > 0 && `. ${t("streak", { count: streak })}`}
        </p>
        <HabitEditor {...{ habit, modules }} />
      </div>
    </Card>
  );
}
