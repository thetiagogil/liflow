"use client";

import { useTranslations } from "next-intl";
import { useOptimistic, useState, useTransition } from "react";
import { CheckboxField } from "@/shared/components/checkbox-field";
import { Dialog } from "@/shared/components/dialog";
import { ListRow } from "@/shared/components/list-row";
import { showCents } from "@/shared/utils/money";
import { saveWithNotice } from "@/shared/utils/notice";
import type { EntryChoices } from "../../entries/domain/choices";
import { deleteItem, tickItem } from "../actions/lists";
import type { List, ListItem } from "../domain/list";
import type { FreeExpense } from "../server/lists";
import { BuyForm } from "./buy-form";
import { ItemForm } from "./item-form";

type ItemRowProps = {
  list: List;
  item: ListItem;
  choices: EntryChoices;
  expenses: FreeExpense[];
};

/** Something in a list. A tick on a gift asks what it cost. */
export function ItemRow({ list, item, choices, expenses }: ItemRowProps) {
  const t = useTranslations("finance.lists");
  const [openWindow, setOpenWindow] = useState<"edit" | "buy" | null>(null);
  const [isDone, setIsDone] = useOptimistic(item.isDone);
  const [, startTransition] = useTransition();

  function tick(next: boolean) {
    if (next && list.kind === "gifts") return setOpenWindow("buy");
    startTransition(async () => {
      setIsDone(next);
      const { realCents, entryId } = item;
      await saveWithNotice(
        () => tickItem(item.id, next),
        () => tickItem(item.id, !next, { realCents, entryId }),
      );
    });
  }

  const cents = item.realCents ?? item.plannedCents;
  const isOtherCost =
    item.realCents !== null &&
    item.plannedCents !== null &&
    item.realCents !== item.plannedCents;

  return (
    <>
      <ListRow
        before={
          <CheckboxField
            label={t(list.kind === "gifts" ? "tickGift" : "tick", {
              name: item.name,
            })}
            hideLabel
            name="done"
            checked={isDone}
            onCheckedChange={tick}
          />
        }
        title={item.name}
        detail={[
          item.personName,
          isOtherCost &&
            t("wasPlanned", { amount: showCents(item.plannedCents ?? 0) }),
        ]
          .filter(Boolean)
          .join(", ")}
        value={cents === null ? undefined : showCents(cents)}
        onOpen={() => setOpenWindow("edit")}
      />
      <Dialog
        title={
          openWindow === "buy"
            ? t("bought", { name: item.name })
            : t("editItem")
        }
        open={openWindow !== null}
        onOpenChange={(open) => !open && setOpenWindow(null)}
        removal={
          openWindow === "edit"
            ? {
                label: t("delete"),
                title: t("deleteItemTitle"),
                detail: t("deleteItemDetail"),
                onConfirm: () => deleteItem(item.id),
              }
            : undefined
        }
      >
        {openWindow === "buy" ? (
          <BuyForm
            {...{ item, choices, expenses }}
            onSaved={() => setOpenWindow(null)}
          />
        ) : (
          <ItemForm
            {...{ list, item }}
            people={choices.people}
            onSaved={() => setOpenWindow(null)}
          />
        )}
      </Dialog>
    </>
  );
}
