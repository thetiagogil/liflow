"use client";

import { Fields } from "@/shared/components/fields";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { ChoiceField } from "@/shared/components/choice-field";
import { FormActions } from "@/shared/components/form-actions";
import { SelectField } from "@/shared/components/select-field";
import { TextField } from "@/shared/components/text-field";
import { WeekdaysField } from "@/shared/components/weekdays-field";
import { weekdays } from "@/shared/utils/date";
import { useSave } from "@/shared/utils/use-save";
import { savePlanItem } from "../actions/plan";
import type { PlanItem } from "../domain/plan";

type PlanItemFormProps = {
  /** The one to change. Without it, the form adds one. */
  item?: PlanItem;
  /** Whether this person logs workouts, so that one can be planned. */
  logsWorkouts: boolean;
  onSaved: () => void;
};

/** The fields of something to do every week. */
export function PlanItemForm({
  item,
  logsWorkouts,
  onSaved,
}: PlanItemFormProps) {
  const t = useTranslations("body.plan");
  const [kind, setKind] = useState(
    (item ? item.minutes : logsWorkouts) ? "workout" : "other",
  );
  const isDaily = !item || item.days.length === weekdays.length;
  const [often, setOften] = useState(isDaily ? "everyDay" : "someDays");
  const [some, setSome] = useState(isDaily ? [] : item.days);
  const { problem, isPending, submit } = useSave(savePlanItem, onSaved);

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      {item && <input type="hidden" name="id" value={item.id} />}
      {(logsWorkouts || item?.minutes) && (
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
      <Fields>
        <TextField
          label={t("name")}
          name="title"
          placeholder={t("example")}
          maxLength={60}
          required
          defaultValue={item?.title}
        />
        {kind === "workout" && (
          <TextField
            label={t("minutes")}
            name="minutes"
            suffix="min"
            inputMode="numeric"
            required
            defaultValue={item?.minutes ? String(item.minutes) : undefined}
          />
        )}
        <SelectField
          label={t("when")}
          options={(["everyDay", "someDays"] as const).map((value) => ({
            value,
            label: t(value),
          }))}
          value={often}
          onValueChange={setOften}
        />
      </Fields>
      {often === "someDays" ? (
        <WeekdaysField
          label={t("when")}
          name="days"
          chosen={some}
          onChosenChange={setSome}
        />
      ) : (
        weekdays.map((weekday) => (
          <input key={weekday} type="hidden" name="days" value={weekday} />
        ))
      )}
      <FormActions error={problem ? t(`problems.${problem}`) : undefined}>
        <Button type="submit" size="large" wide disabled={isPending}>
          {t("save")}
        </Button>
      </FormActions>
    </form>
  );
}
