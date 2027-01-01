"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { FormError } from "@/shared/components/form-error";
import { MoneyField } from "@/shared/components/money-field";
import { TextField } from "@/shared/components/text-field";
import { useSave } from "@/shared/utils/use-save";
import { saveGoal } from "../actions/goals";
import type { Goal } from "../domain/goal";
import { AreaField, type Areas } from "./area-field";

type GoalFormProps = {
  modules: Areas;
  /** The one to change. Without it, the form adds one. */
  goal?: Goal;
  onSaved: () => void;
};

/** The fields of a goal. */
export function GoalForm({ modules, goal, onSaved }: GoalFormProps) {
  const t = useTranslations();
  const [name, setName] = useState(goal?.name ?? "");
  const [day, setDay] = useState(goal?.targetDay ?? "");
  const { problem, isPending, submit } = useSave(saveGoal, onSaved);

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      {goal && <input type="hidden" name="id" value={goal.id} />}
      <TextField
        label={t("goals.name")}
        name="name"
        autoComplete="off"
        maxLength={60}
        required
        value={name}
        onValueChange={setName}
      />
      <MoneyField
        label={t("goals.target")}
        name="target"
        required
        defaultCents={goal?.targetCents}
      />
      <TextField
        label={t("goals.day")}
        name="day"
        type="date"
        required
        value={day}
        onValueChange={setDay}
      />
      <AreaField modules={modules} first={goal?.module} />
      <FormError>
        {problem ? t(`goals.problems.${problem}`) : undefined}
      </FormError>
      <Button type="submit" size="large" wide disabled={isPending}>
        {t("goals.save")}
      </Button>
    </form>
  );
}
