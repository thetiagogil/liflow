"use client";

import { useTranslations } from "next-intl";
import { weekdays, type Weekday } from "../utils/date";
import { CheckboxField } from "./checkbox-field";

type WeekdaysFieldProps = {
  /** What the days are for. Only for screen readers. */
  label: string;
  /** The form sends one of these for each chosen day. */
  name: string;
  /** What is sent for a day. Without it, the day itself, such as "mon". */
  nameValue?: (weekday: Weekday) => string;
  chosen: Weekday[];
  onChosenChange: (chosen: Weekday[]) => void;
};

/** The days of a week as circles, where several can be on. */
export function WeekdaysField({
  label,
  name,
  nameValue = (weekday) => weekday,
  chosen,
  onChosenChange,
}: WeekdaysFieldProps) {
  const t = useTranslations("calendar.weekdays");

  return (
    <div className="flex flex-wrap justify-between gap-y-2">
      {weekdays.map((weekday) => (
        <CheckboxField
          key={weekday}
          name={name}
          value={nameValue(weekday)}
          label={`${label}, ${t(`${weekday}.long`)}`}
          circle={t(`${weekday}.short`)}
          checked={chosen.includes(weekday)}
          onCheckedChange={(isOn) =>
            onChosenChange(
              isOn
                ? [...chosen, weekday]
                : chosen.filter((other) => other !== weekday),
            )
          }
        />
      ))}
    </div>
  );
}
