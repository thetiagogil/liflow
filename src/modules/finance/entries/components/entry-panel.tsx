"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useTransition } from "react";
import { Button } from "@/shared/components/button";
import { PageHeader } from "@/shared/components/page-header";
import { deleteWithNotice } from "@/shared/utils/notice";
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
  const [isPending, startTransition] = useTransition();
  const panel = useRef<HTMLDivElement>(null);

  // The list doesn't move when an entry opens. Alone, it starts at the top.
  useEffect(() => {
    const isAbove = (panel.current?.getBoundingClientRect().top ?? 0) < 0;
    if (isAbove) window.scrollTo(0, 0);
  }, []);

  const deleteButton = (
    <Button
      look="soft"
      disabled={isPending}
      onClick={() =>
        startTransition(() =>
          deleteWithNotice(deleteEntry.bind(null, entry.id)),
        )
      }
    >
      {t("delete")}
    </Button>
  );

  return (
    <div
      ref={panel}
      className="@3xl:sticky @3xl:top-5 @3xl:max-h-[calc(100dvh-2.5rem)] @3xl:self-start @3xl:overflow-y-auto @3xl:rounded-lg @3xl:border @3xl:border-line @3xl:bg-surface @3xl:p-5"
    >
      {/* Alone, it is a page. Beside the list, it is a part of one. */}
      <div className="@3xl:hidden">
        <PageHeader
          back={{ label: t("all"), href: listHref }}
          title={t("edit")}
          actions={deleteButton}
        />
      </div>
      <div className="mb-5 hidden items-center gap-2 @3xl:flex">
        <h2 className="grow text-lg font-semibold">{t("edit")}</h2>
        {deleteButton}
        <Button look="plain" icon="close" iconOnly href={listHref}>
          {t("all")}
        </Button>
      </div>
      <div className="@max-3xl:rounded-lg @max-3xl:border @max-3xl:border-line @max-3xl:bg-surface @max-3xl:p-5">
        <EntryForm
          {...{ entry, choices }}
          onSaved={() => router.push(listHref)}
        />
      </div>
    </div>
  );
}
