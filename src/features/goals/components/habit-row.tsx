import { useTranslations } from "next-intl";
import { ListRow } from "@/shared/components/list-row";
import { addDays, weekdays, weekStart } from "@/shared/utils/date";
import { tickHabit } from "../actions/habits";
import { measureHabit, type Habit } from "../domain/habit";
import type { Areas } from "./area-field";
import { HabitDay } from "./habit-day";
import { HabitEditor } from "./habit-editor";

type HabitRowProps = {
  /** Such as "2026-12-30". */
  today: string;
  habit: Habit;
  modules: Areas;
};

/** A habit with the days of this week, which are ticked right there. */
export function HabitRow({ today, habit, modules }: HabitRowProps) {
  const t = useTranslations("goals.habits");
  const { id, name, times, days } = habit;
  const { streak } = measureHabit(habit, today);
  const monday = weekStart(today);
  const often = t("times", { count: times });

  return (
    <ListRow
      title={name}
      detail={
        streak > 0 ? `${often}. ${t("streak", { count: streak })}` : often
      }
      value={t("done", { done: days.length, times })}
      marks={weekdays.map((weekday, index) => {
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
      action={<HabitEditor {...{ habit, modules }} />}
    />
  );
}
