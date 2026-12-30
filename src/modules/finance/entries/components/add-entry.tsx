"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/shared/components/button";
import { useCloseDialog } from "@/shared/components/dialog";
import { EntryForm, type EntryFormProps } from "./entry-form";

/** What finance puts in the add window of the app. */
export function AddEntry(props: Omit<EntryFormProps, "entry" | "onSaved">) {
  const t = useTranslations("finance.accounts");
  const close = useCloseDialog();

  if (!props.firstAccountId) {
    return (
      <>
        <p className="mb-6 text-muted">{t("firstOne")}</p>
        <Button size="large" wide href="/finance/accounts" onClick={close}>
          {t("goToAccounts")}
        </Button>
      </>
    );
  }

  return <EntryForm {...props} onSaved={close} />;
}
