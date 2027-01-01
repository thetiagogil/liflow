"use client";

import { Fields } from "@/shared/components/fields";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { FormActions } from "@/shared/components/form-actions";
import { SelectField } from "@/shared/components/select-field";
import { TextField } from "@/shared/components/text-field";
import { useSaveWithUndo } from "@/shared/utils/use-save";
import { saveHabit } from "../actions/habits";
import type { Habit } from "../domain/habit";
import { AreaField, type Areas } from "./area-field";

type HabitFormProps = {
  modules: Areas;
  /** The one to change. Without it, the form adds one. */
  habit?: Habit;
  onSaved: () => void;
};

/** The fields of a habit. */
export function HabitForm({ modules, habit, onSaved }: HabitFormProps) {
  const t = useTranslations("goals.habits");
  const [times, setTimes] = useState(String(habit?.times ?? 7));
  const { problem, isPending, submit } = useSaveWithUndo(saveHabit, onSaved);

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      {habit && <input type="hidden" name="id" value={habit.id} />}
      <TextField
        label={t("name")}
        name="name"
        placeholder={t("example")}
        autoComplete="off"
        maxLength={60}
        required
        defaultValue={habit?.name}
      />
      <Fields>
        <SelectField
          label={t("often")}
          name="times"
          options={[7, 6, 5, 4, 3, 2, 1].map((count) => ({
            value: String(count),
            label: t("times", { count }),
          }))}
          value={times}
          onValueChange={setTimes}
        />
        <AreaField modules={modules} first={habit?.module} />
      </Fields>
      <FormActions error={problem ? t(`problems.${problem}`) : undefined}>
        <Button type="submit" size="large" wide disabled={isPending}>
          {t("save")}
        </Button>
      </FormActions>
    </form>
  );
}
