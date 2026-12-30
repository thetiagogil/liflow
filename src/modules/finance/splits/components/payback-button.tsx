"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { Dialog } from "@/shared/components/dialog";
import { EntryForm } from "../../entries/components/entry-form";
import type { EntryChoices } from "../../entries/domain/choices";
import type { Person } from "../../people/domain/person";

type PaybackButtonProps = {
  person: Person;
  choices: EntryChoices;
  /** When the debt is the one inside a trip. */
  tripId?: string;
};

/** Records that a debt was paid back, all of it or a part. */
export function PaybackButton({ person, choices, tripId }: PaybackButtonProps) {
  const t = useTranslations("finance.debts");
  const [open, setOpen] = useState(false);
  const owesYou = person.balanceCents > 0;

  return (
    <>
      <Button look="outline" onClick={() => setOpen(true)}>
        {t("settle")}
      </Button>
      <Dialog
        title={t(owesYou ? "theyPaid" : "youPaid", { name: person.name })}
        open={open}
        onOpenChange={setOpen}
      >
        <EntryForm
          choices={choices}
          start={{
            kind: owesYou ? "payback_in" : "payback_out",
            cents: Math.abs(person.balanceCents),
            personId: person.id,
            tripId,
          }}
          onSaved={() => setOpen(false)}
        />
      </Dialog>
    </>
  );
}
