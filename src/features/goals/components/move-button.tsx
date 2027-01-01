"use client";

import { Fields } from "@/shared/components/fields";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { Dialog } from "@/shared/components/dialog";
import { FormActions } from "@/shared/components/form-actions";
import { TextField } from "@/shared/components/text-field";
import { today } from "@/shared/utils/date";
import { useSaveWithUndo } from "@/shared/utils/use-save";
import { saveMove } from "../actions/goals";
import type { Goal } from "../domain/goal";
import { AmountField } from "./amount-field";

type MoveButtonProps = {
  /** One that counts something. */
  goal: Goal;
  way: "aside" | "back";
};

/** Adds money, or what the goal counts, or takes it back. */
export function MoveButton({ goal, way }: MoveButtonProps) {
  const t = useTranslations("goals");
  const counted = goal.kind === "money" ? "money" : "number";
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        look={way === "aside" ? "main" : "soft"}
        onClick={() => setOpen(true)}
      >
        {t(`counts.${counted}.${way}`)}
      </Button>
      <Dialog
        title={t(`counts.${counted}.${way}`)}
        open={open}
        onOpenChange={setOpen}
      >
        <MoveForm {...{ goal, way }} onSaved={() => setOpen(false)} />
      </Dialog>
    </>
  );
}

function MoveForm({
  goal,
  way,
  onSaved,
}: MoveButtonProps & { onSaved: () => void }) {
  const t = useTranslations("goals");
  const counted = goal.kind === "money" ? "money" : "number";
  const [day, setDay] = useState(today());
  const { problem, isPending, submit } = useSaveWithUndo(saveMove, onSaved);

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <input type="hidden" name="goal" value={goal.id} />
      <input type="hidden" name="way" value={way} />
      <Fields>
        <AmountField
          kind={goal.kind}
          label={
            goal.kind === "money"
              ? t("amount")
              : t("amountOf", { unit: goal.unit })
          }
          name="amount"
          hint={goal.kind === "money" ? t("noAccount") : undefined}
        />
        <TextField
          label={t("moveDay")}
          name="day"
          type="date"
          required
          value={day}
          onValueChange={setDay}
        />
      </Fields>
      <FormActions
        error={
          problem === "tooMuch"
            ? t(`counts.${counted}.tooMuch`)
            : problem
              ? t(`problems.${problem}`)
              : undefined
        }
      >
        <Button type="submit" size="large" wide disabled={isPending}>
          {t("save")}
        </Button>
      </FormActions>
    </form>
  );
}
