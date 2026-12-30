"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { ChoiceField } from "@/shared/components/choice-field";
import { FormError } from "@/shared/components/form-error";
import { MoneyField } from "@/shared/components/money-field";
import { SelectField } from "@/shared/components/select-field";
import { TextField } from "@/shared/components/text-field";
import { today } from "@/shared/utils/date";
import { useSave } from "@/shared/utils/use-save";
import type { Account } from "../../accounts/domain/account";
import type { Category } from "../../categories/domain/category";
import { saveEntry } from "../actions/entries";
import { entryKinds, type Entry } from "../domain/entry";

export type EntryFormProps = {
  accounts: Account[];
  categories: Category[];
  /** The account that is already chosen in a new entry. */
  firstAccountId?: string;
  /** The entry to change. Without it, the form adds one. */
  entry?: Entry;
  onSaved: () => void;
};

export function EntryForm({
  accounts,
  categories,
  firstAccountId,
  entry,
  onSaved,
}: EntryFormProps) {
  const t = useTranslations("finance.entries");
  const [kind, setKind] = useState<string>(entry?.kind ?? "expense");
  const [category, setCategory] = useState(entry?.categoryId ?? "");
  const [account, setAccount] = useState(
    entry?.accountId ?? firstAccountId ?? "",
  );
  const [day, setDay] = useState(entry?.day ?? today());
  const [note, setNote] = useState(entry?.note ?? "");
  const { problem, isPending, submit } = useSave(saveEntry, onSaved);

  // What is hidden or archived shows only where it was already chosen.
  const openAccounts = accounts.filter(
    ({ id, isArchived }) => !isArchived || id === entry?.accountId,
  );
  const openCategories = categories.filter(
    (one) =>
      one.kind === kind && (!one.isHidden || one.id === entry?.categoryId),
  );

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      {entry && <input type="hidden" name="id" value={entry.id} />}
      <MoneyField
        label={t("amount")}
        name="amount"
        required
        defaultCents={entry?.cents}
      />
      <ChoiceField
        label={t("kind")}
        name="kind"
        options={entryKinds.map((value) => ({
          value,
          label: t(`kinds.${value}`),
        }))}
        value={kind}
        onValueChange={(next) => {
          setKind(next);
          setCategory("");
        }}
      />
      <SelectField
        label={t("category")}
        name="category"
        options={[
          { value: "", label: t("noCategory") },
          ...openCategories.map(({ id, name }) => ({ value: id, label: name })),
        ]}
        value={category}
        onValueChange={setCategory}
      />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] gap-5">
        <SelectField
          label={t("account")}
          name="account"
          options={openAccounts.map(({ id, name }) => ({
            value: id,
            label: name,
          }))}
          value={account}
          onValueChange={setAccount}
        />
        <TextField
          label={t("day")}
          name="day"
          type="date"
          required
          value={day}
          onValueChange={setDay}
        />
      </div>
      <TextField
        label={t("note")}
        name="note"
        autoComplete="off"
        maxLength={200}
        value={note}
        onValueChange={setNote}
      />
      <FormError>{problem ? t(`problems.${problem}`) : undefined}</FormError>
      <Button type="submit" size="large" wide disabled={isPending}>
        {t("save")}
      </Button>
    </form>
  );
}
