"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { FormError } from "@/shared/components/form-error";
import { TextField } from "@/shared/components/text-field";
import { weekdays } from "@/shared/utils/date";
import { useSaveWithUndo } from "@/shared/utils/use-save";
import { savePlanItem } from "../actions/plan";

/** Adds something to the plan by its name, on every day. */
export function AddPlanItem() {
  const t = useTranslations("body.plan");
  const [title, setTitle] = useState("");
  const { problem, isPending, submit } = useSaveWithUndo(savePlanItem, () =>
    setTitle(""),
  );

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <div className="flex gap-3">
        <div className="min-w-0 flex-1">
          <TextField
            label={t("new")}
            hideLabel
            name="title"
            placeholder={t("new")}
            maxLength={60}
            required
            value={title}
            onValueChange={setTitle}
          />
        </div>
        <Button type="submit" icon="plus" iconOnly disabled={isPending}>
          {t("add")}
        </Button>
      </div>
      {weekdays.map((weekday) => (
        <input key={weekday} type="hidden" name="days" value={weekday} />
      ))}
      {problem && <FormError>{t(`problems.${problem}`)}</FormError>}
    </form>
  );
}
