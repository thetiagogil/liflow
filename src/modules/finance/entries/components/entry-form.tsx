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
import { writtenKinds, type Entry, type EntryKind } from "../domain/entry";

export type EntryFormProps = {
  accounts: Account[];
  categories: Category[];
  /** The account that is already chosen in a new entry. */
  firstAccountId?: string;
  /** What a new entry already has written. */
  start?: { kind: EntryKind; cents: number };
  /** The entry to change. Without it, the form adds one. */
  entry?: Entry;
  onSaved: () => void;
};

export function EntryForm({
  accounts,
  categories,
  firstAccountId,
  start,
  entry,
  onSaved,
}: EntryFormProps) {
  const t = useTranslations("finance.entries");
  const [kind, setKind] = useState<string>(
    entry?.kind ?? start?.kind ?? "expense",
  );
  const [category, setCategory] = useState(entry?.categoryId ?? "");
  const [account, setAccount] = useState(
    entry?.accountId ?? firstAccountId ?? "",
  );
  const [toAccount, setToAccount] = useState(entry?.toAccountId ?? "");
  const [day, setDay] = useState(entry?.day ?? today());
  const [note, setNote] = useState(entry?.note ?? "");
  const { problem, isPending, submit } = useSave(saveEntry, onSaved);

  // What is hidden or archived shows only where it was already chosen.
  const openAccounts = accounts.filter(
    ({ id, isArchived }) =>
      !isArchived || id === entry?.accountId || id === entry?.toAccountId,
  );
  const openCategories = categories.filter(
    (one) =>
      one.kind === kind && (!one.isHidden || one.id === entry?.categoryId),
  );

  const accountOptions = openAccounts.map(({ id, name }) => ({
    value: id,
    label: name,
  }));
  const isTransfer = kind === "transfer";
  // It belongs to its investment, so only the amount, day and note change.
  const isGain = kind === "gain" || kind === "loss";
  const targets = accountOptions.filter(({ value }) => value !== account);
  // The other account can't be the one the money leaves.
  const target = targets.find(({ value }) => value === toAccount) ?? targets[0];

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      {entry && <input type="hidden" name="id" value={entry.id} />}
      <MoneyField
        label={t("amount")}
        name="amount"
        required
        defaultCents={entry?.cents ?? start?.cents}
      />
      {isGain ? (
        <input type="hidden" name="kind" value={kind} />
      ) : (
        <ChoiceField
          label={t("kind")}
          name="kind"
          options={writtenKinds
            .filter(
              (value) => value !== "transfer" || accountOptions.length > 1,
            )
            .map((value) => ({
              value,
              label: t(`kinds.${value}`),
            }))}
          value={kind}
          onValueChange={(next) => {
            setKind(next);
            setCategory("");
          }}
        />
      )}
      {!isTransfer && !isGain && (
        <SelectField
          label={t("category")}
          name="category"
          options={[
            { value: "", label: t("noCategory") },
            ...openCategories.map(({ id, name }) => ({
              value: id,
              label: name,
            })),
          ]}
          value={category}
          onValueChange={setCategory}
        />
      )}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] gap-5">
        <SelectField
          label={isTransfer ? t("from") : t("account")}
          name="account"
          options={
            isGain
              ? accountOptions.filter(({ value }) => value === account)
              : accountOptions
          }
          value={account}
          onValueChange={setAccount}
        />
        {isTransfer && target && (
          <SelectField
            label={t("to")}
            name="toAccount"
            options={targets}
            value={target.value}
            onValueChange={setToAccount}
          />
        )}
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
