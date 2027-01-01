"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { ChoiceField } from "@/shared/components/choice-field";
import { FormError } from "@/shared/components/form-error";
import { TextField } from "@/shared/components/text-field";
import { useSave } from "@/shared/utils/use-save";
import { saveGoal } from "../actions/goals";
import { goalKinds, type Goal } from "../domain/goal";
import { AmountField } from "./amount-field";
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
  const [kind, setKind] = useState<string>(goal?.kind ?? "money");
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
      {goal ? (
        // The kind stays, because what was added was for it.
        <input type="hidden" name="kind" value={kind} />
      ) : (
        <ChoiceField
          label={t("goals.counted")}
          name="kind"
          options={goalKinds.map((value) => ({
            value,
            label: t(`goals.goalKinds.${value}`),
          }))}
          value={kind}
          onValueChange={setKind}
        />
      )}
      {kind === "number" && (
        <TextField
          label={t("goals.unit")}
          name="unit"
          placeholder={t("goals.unitExample")}
          autoComplete="off"
          maxLength={20}
          required
          defaultValue={goal?.unit}
        />
      )}
      {kind !== "done" && (
        <AmountField
          key={kind}
          kind={kind === "money" ? "money" : "number"}
          label={t(kind === "money" ? "goals.target" : "goals.targetNumber")}
          name="target"
          first={goal?.target}
        />
      )}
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
