"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { Dialog } from "@/shared/components/dialog";
import { FormError } from "@/shared/components/form-error";
import { MoneyField } from "@/shared/components/money-field";
import { TextField } from "@/shared/components/text-field";
import { today } from "@/shared/utils/date";
import { useSave } from "@/shared/utils/use-save";
import { saveMove } from "../actions/goals";

type MoveButtonProps = { goalId: string; way: "aside" | "back" };

/** Sets money aside for a goal, or takes it back. */
export function MoveButton({ goalId, way }: MoveButtonProps) {
  const t = useTranslations("goals");
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        look={way === "aside" ? "main" : "outline"}
        onClick={() => setOpen(true)}
      >
        {t(`ways.${way}`)}
      </Button>
      <Dialog title={t(`ways.${way}`)} open={open} onOpenChange={setOpen}>
        <MoveForm {...{ goalId, way }} onSaved={() => setOpen(false)} />
      </Dialog>
    </>
  );
}

function MoveForm({
  goalId,
  way,
  onSaved,
}: MoveButtonProps & { onSaved: () => void }) {
  const t = useTranslations("goals");
  const [day, setDay] = useState(today());
  const { problem, isPending, submit } = useSave(saveMove, onSaved);

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <input type="hidden" name="goal" value={goalId} />
      <input type="hidden" name="way" value={way} />
      <MoneyField
        label={t("amount")}
        name="amount"
        required
        hint={t("noAccount")}
      />
      <TextField
        label={t("moveDay")}
        name="day"
        type="date"
        required
        value={day}
        onValueChange={setDay}
      />
      <FormError>{problem ? t(`problems.${problem}`) : undefined}</FormError>
      <Button type="submit" size="large" wide disabled={isPending}>
        {t("save")}
      </Button>
    </form>
  );
}
