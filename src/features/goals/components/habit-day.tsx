"use client";

import { useTranslations } from "next-intl";
import { CheckboxField } from "@/shared/components/checkbox-field";
import { FormError } from "@/shared/components/form-error";
import type { Weekday } from "@/shared/utils/date";
import { useTick } from "@/shared/utils/use-tick";

type HabitDayProps = {
  /** The name of the habit. */
  name: string;
  weekday: Weekday;
  isDone: boolean;
  /** A day still to come can't be ticked. */
  isAhead: boolean;
  onTick: (isDone: boolean) => Promise<boolean>;
};

/** One day of a habit, as a circle that is ticked. It saves by itself. */
export function HabitDay({
  name,
  weekday,
  isDone,
  isAhead,
  onTick,
}: HabitDayProps) {
  const t = useTranslations();
  const { shown, hasFailed, tick } = useTick(isDone, onTick);

  return (
    <>
      <CheckboxField
        name="done"
        label={`${name}, ${t(`calendar.weekdays.${weekday}.long`)}`}
        circle={t(`calendar.weekdays.${weekday}.short`)}
        checked={shown}
        disabled={isAhead}
        onCheckedChange={tick}
      />
      {hasFailed && (
        // On a line of its own, below all the days.
        <div className="order-last basis-full">
          <FormError>{t("tick.failed")}</FormError>
        </div>
      )}
    </>
  );
}
