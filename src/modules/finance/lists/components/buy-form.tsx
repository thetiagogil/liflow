"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { ChoiceField } from "@/shared/components/choice-field";
import { FormActions } from "@/shared/components/form-actions";
import { MoneyField } from "@/shared/components/money-field";
import { SelectField } from "@/shared/components/select-field";
import { showDay } from "@/shared/utils/date";
import { showCents } from "@/shared/utils/money";
import { useSave } from "@/shared/utils/use-save";
import { EntryForm } from "../../entries/components/entry-form";
import type { EntryChoices } from "../../entries/domain/choices";
import { buyItem } from "../actions/lists";
import type { ListItem } from "../domain/list";
import type { FreeExpense } from "../server/lists";

type BuyFormProps = {
  item: ListItem;
  choices: EntryChoices;
  expenses: FreeExpense[];
  onSaved: () => void;
};

/** What a gift cost: a new expense, one that is already there, or neither. */
export function BuyForm({ item, choices, expenses, onSaved }: BuyFormProps) {
  const t = useTranslations("finance.lists");
  const ways = [
    ...(choices.accounts.some(({ isArchived }) => !isArchived) ? ["new"] : []),
    ...(expenses.length > 0 ? ["old"] : []),
    "none",
  ] as ("new" | "old" | "none")[];
  const [way, setWay] = useState(ways[0] ?? "none");
  const [expense, setExpense] = useState(expenses[0]?.id ?? "");
  const { problem, isPending, submit } = useSave(buyItem, onSaved);

  return (
    <div className="flex flex-col gap-5">
      {ways.length > 1 && (
        <ChoiceField
          label={t("way")}
          name="way"
          options={ways.map((value) => ({ value, label: t(`ways.${value}`) }))}
          value={way}
          onValueChange={(next) => setWay(next as typeof way)}
        />
      )}
      {way === "new" ? (
        <EntryForm
          choices={choices}
          start={{
            kind: "expense",
            cents: item.plannedCents ?? undefined,
            note: item.name,
          }}
          listItemId={item.id}
          onSaved={onSaved}
        />
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-5">
          <input type="hidden" name="id" value={item.id} />
          {way === "old" ? (
            <SelectField
              label={t("whichEntry")}
              name="entry"
              layout="above"
              options={expenses.map(({ id, name, day, cents }) => ({
                value: id,
                label: [
                  name || t("expense"),
                  showCents(cents),
                  showDay(day),
                ].join(", "),
              }))}
              value={expense}
              onValueChange={setExpense}
            />
          ) : (
            <MoneyField
              key="real"
              label={t("realCost")}
              hint={t("notAnEntry")}
              name="real"
            />
          )}
          <FormActions error={problem ? t(`problems.${problem}`) : undefined}>
            <Button type="submit" size="large" wide disabled={isPending}>
              {t("save")}
            </Button>
          </FormActions>
        </form>
      )}
    </div>
  );
}
