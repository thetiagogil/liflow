"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { ConfirmButton } from "@/shared/components/confirm-button";
import { PageHeader } from "@/shared/components/page-header";
import { deleteEntry } from "../actions/entries";
import type { EntryChoices } from "../domain/choices";
import type { Entry } from "../domain/entry";
import { EntryForm } from "./entry-form";

type EntryPageProps = {
  entry: Entry;
  choices: EntryChoices;
};

/** One entry, to change or delete. */
export function EntryPage({ entry, choices }: EntryPageProps) {
  const t = useTranslations("finance.entries");
  const router = useRouter();

  return (
    <div className="max-w-md">
      <PageHeader
        back={{ label: t("all"), href: "/finance/entries" }}
        title={t("edit")}
        actions={
          <ConfirmButton
            title={t("deleteTitle")}
            detail={t("deleteDetail")}
            onConfirm={() => deleteEntry(entry.id)}
          >
            {t("delete")}
          </ConfirmButton>
        }
      />
      <EntryForm
        {...{ entry, choices }}
        onSaved={() => router.push("/finance/entries")}
      />
    </div>
  );
}
