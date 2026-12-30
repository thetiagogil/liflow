"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { ConfirmButton } from "@/shared/components/confirm-button";
import { PageHeader } from "@/shared/components/page-header";
import { deleteEntry } from "../actions/entries";
import type { EntryChoices } from "../domain/choices";
import type { Entry } from "../domain/entry";
import { EntryForm } from "./entry-form";

type EntryPanelProps = {
  entry: Entry;
  choices: EntryChoices;
  /** The list it came from, with its filters. */
  listHref: string;
};

/** One entry, to change or delete: beside the list, or alone on a phone. */
export function EntryPanel({ entry, choices, listHref }: EntryPanelProps) {
  const t = useTranslations("finance.entries");
  const router = useRouter();
  const panel = useRef<HTMLDivElement>(null);

  // The list doesn't move when an entry opens. Alone, it starts at the top.
  useEffect(() => {
    const isAbove = (panel.current?.getBoundingClientRect().top ?? 0) < 0;
    if (isAbove) window.scrollTo(0, 0);
  }, []);

  return (
    <div
      ref={panel}
      className="@3xl:sticky @3xl:top-5 @3xl:max-h-[calc(100dvh-2.5rem)] @3xl:self-start @3xl:overflow-y-auto @3xl:rounded-lg @3xl:bg-card @3xl:p-5"
    >
      <PageHeader
        back={{ label: t("all"), href: listHref }}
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
        onSaved={() => router.push(listHref)}
      />
    </div>
  );
}
