"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { Dialog } from "@/shared/components/dialog";
import { EntryForm } from "../../entries/components/entry-form";
import type { EntryChoices } from "../../entries/domain/choices";

type AddExpenseProps = { tripId: string; choices: EntryChoices };

/** The button that adds an expense to a trip, and its window. */
export function AddExpense({ tripId, choices }: AddExpenseProps) {
  const t = useTranslations("finance.trips");
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button look="soft" icon="plus" onClick={() => setOpen(true)}>
        {t("add")}
      </Button>
      <Dialog title={t("add")} open={open} onOpenChange={setOpen}>
        <EntryForm
          choices={choices}
          start={{ kind: "expense", tripId }}
          onSaved={() => setOpen(false)}
        />
      </Dialog>
    </>
  );
}
