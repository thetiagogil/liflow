"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { ChoiceField } from "@/shared/components/choice-field";
import { FormActions } from "@/shared/components/form-actions";
import { TextField } from "@/shared/components/text-field";
import { useSaveWithUndo } from "@/shared/utils/use-save";
import { savePlanItem } from "../actions/plan";
import type { PlanItem } from "../domain/plan";

type PlanItemFormProps = {
  item: PlanItem;
  /** Whether this person logs workouts, so that one can be planned. */
  logsWorkouts: boolean;
  onSaved: () => void;
};

/** What something to do every week is. Its days change outside of this form. */
export function PlanItemForm({
  item,
  logsWorkouts,
  onSaved,
}: PlanItemFormProps) {
  const t = useTranslations("body.plan");
  const [kind, setKind] = useState(item.minutes ? "workout" : "other");
  const { problem, isPending, submit } = useSaveWithUndo(savePlanItem, onSaved);

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <input type="hidden" name="id" value={item.id} />
      {item.days.map((day) => (
        <input key={day} type="hidden" name="days" value={day} />
      ))}
      {(logsWorkouts || item.minutes) && (
        <ChoiceField
          label={t("kind")}
          name="kind"
          options={(["workout", "other"] as const).map((value) => ({
            value,
            label: t(value),
          }))}
          value={kind}
          onValueChange={setKind}
        />
      )}
      <TextField
        label={t("name")}
        name="title"
        placeholder={t("example")}
        maxLength={60}
        required
        defaultValue={item.title}
      />
      {kind === "workout" && (
        <TextField
          label={t("minutes")}
          name="minutes"
          suffix="min"
          inputMode="numeric"
          required
          defaultValue={item.minutes ? String(item.minutes) : undefined}
        />
      )}
      <FormActions error={problem ? t(`problems.${problem}`) : undefined}>
        <Button type="submit" size="large" wide disabled={isPending}>
          {t("save")}
        </Button>
      </FormActions>
    </form>
  );
}
