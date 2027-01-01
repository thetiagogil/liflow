"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { useCloseDialog } from "@/shared/components/dialog-context";
import { OneLine } from "../../one-line/components/one-line";
import type { PastEntry } from "../../one-line/domain/read-line";
import type { EntryChoices } from "../domain/choices";
import { EntryForm, type EntryFormProps } from "./entry-form";

type AddEntryProps = {
  choices: EntryChoices;
  firstAccountId?: string;
  past: PastEntry[];
};

/** What finance puts in the add window of the app. */
export function AddEntry({ choices, firstAccountId, past }: AddEntryProps) {
  const t = useTranslations("finance.accounts");
  const close = useCloseDialog();
  const [start, setStart] = useState<EntryFormProps["start"]>();
  const [timesFilled, setTimesFilled] = useState(0);

  if (!firstAccountId) {
    return (
      <>
        <p className="mb-6 text-muted">{t("firstOne")}</p>
        <Button size="large" wide href="/finance/accounts" onClick={close}>
          {t("goToAccounts")}
        </Button>
      </>
    );
  }

  return (
    <>
      <OneLine
        choices={choices}
        past={past}
        onRead={(read, splitWith) => {
          setStart({ ...read, splitWith });
          setTimesFilled((times) => times + 1);
        }}
      />
      <EntryForm
        // A new key starts the form again, with what the line says.
        key={timesFilled}
        choices={choices}
        firstAccountId={firstAccountId}
        start={start}
        isReadyToSave={timesFilled > 0}
        onSaved={close}
      />
    </>
  );
}
