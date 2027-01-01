"use client";

import { NoteField } from "@/shared/components/note-field";
import { Fields } from "@/shared/components/fields";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/shared/components/button";
import { ChoiceField } from "@/shared/components/choice-field";
import { FormActions } from "@/shared/components/form-actions";
import { MoneyField } from "@/shared/components/money-field";
import { SelectField } from "@/shared/components/select-field";
import { TextField } from "@/shared/components/text-field";
import { today } from "@/shared/utils/date";
import { useSave } from "@/shared/utils/use-save";
import { SplitFields } from "../../splits/components/split-fields";
import { saveEntry } from "../actions/entries";
import type { EntryChoices } from "../domain/choices";
import { writtenKinds, type Entry, type EntryKind } from "../domain/entry";

export type EntryFormProps = {
  choices: EntryChoices;
  /** The account that is already chosen in a new entry. */
  firstAccountId?: string;
  /** What a new entry already has written. */
  start?: {
    kind: EntryKind;
    cents?: number;
    note?: string;
    categoryId?: string | null;
    personId?: string;
    tripId?: string;
    /** People who share it in equal parts. */
    splitWith?: string[];
  };
  /** The gift or thing in a list that this expense buys. */
  listItemId?: string;
  /** Puts the cursor on the save button, when all is already filled in. */
  isReadyToSave?: boolean;
  /** The entry to change. Without it, the form adds one. */
  entry?: Entry;
  onSaved: () => void;
};

export function EntryForm({
  choices: { accounts, categories, people, trips },
  firstAccountId = accounts.find(({ isArchived }) => !isArchived)?.id,
  start,
  isReadyToSave = false,
  listItemId,
  entry,
  onSaved,
}: EntryFormProps) {
  const t = useTranslations("finance.entries");
  const [kind, setKind] = useState<string>(
    entry?.kind ?? start?.kind ?? "expense",
  );
  const [cents, setCents] = useState(entry?.cents ?? start?.cents ?? null);
  const [person, setPerson] = useState(
    entry?.personId ?? start?.personId ?? "",
  );
  const [category, setCategory] = useState(
    entry?.categoryId ?? start?.categoryId ?? "",
  );
  const [account, setAccount] = useState(
    entry?.accountId ?? firstAccountId ?? "",
  );
  const [toAccount, setToAccount] = useState(entry?.toAccountId ?? "");
  const [trip, setTrip] = useState(entry?.tripId ?? start?.tripId ?? "");
  const [day, setDay] = useState(entry?.day ?? today());
  const [note, setNote] = useState(entry?.note ?? start?.note ?? "");
  const { problem, isPending, submit } = useSave(saveEntry, onSaved);

  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (!isReadyToSave) return;
    formRef.current
      ?.querySelector<HTMLButtonElement>("button[type=submit]")
      ?.focus();
  }, [isReadyToSave]);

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
  const isExpense = kind === "expense";
  const isGain = kind === "gain" || kind === "loss";
  // Gains, paybacks and what is bought come from elsewhere, so their kind never changes.
  const isWritten = !listItemId && writtenKinds.some((value) => value === kind);
  const isPaidByOther = isExpense && person !== "";
  const targets = accountOptions.filter(({ value }) => value !== account);
  // The other account can't be the one the money leaves.
  const target = targets.find(({ value }) => value === toAccount) ?? targets[0];

  return (
    <form ref={formRef} onSubmit={submit} className="flex flex-col gap-5">
      {entry && <input type="hidden" name="id" value={entry.id} />}
      {listItemId && <input type="hidden" name="listItem" value={listItemId} />}
      {person !== "" && (isExpense || !isWritten) && (
        <input type="hidden" name="person" value={person} />
      )}
      {!isWritten ? (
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
      <Fields>
        {" "}
        <MoneyField
          label={t("amount")}
          name="amount"
          required
          defaultCents={entry?.cents ?? start?.cents}
          onCentsChange={setCents}
        />
        {(isExpense || kind === "income") && (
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
        <Fields short>
          {!isPaidByOther && (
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
          )}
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
        </Fields>
        {isExpense && (
          <SplitFields
            cents={cents}
            people={people}
            saved={entry?.splits}
            startWith={start?.splitWith}
            payer={person}
            onPayerChange={setPerson}
          />
        )}
        {isExpense && trips.length > 0 && !listItemId && (
          <SelectField
            label={t("trip")}
            name="trip"
            options={[
              { value: "", label: t("noTrip") },
              ...trips.map(({ id, name }) => ({ value: id, label: name })),
            ]}
            value={trip}
            onValueChange={setTrip}
          />
        )}
        {!isWritten && !isGain && !listItemId && trip !== "" && (
          <input type="hidden" name="trip" value={trip} />
        )}
        <NoteField
          label={t("note")}

          maxLength={200}
          value={note}
          onValueChange={setNote}
        />
      </Fields>
      <FormActions error={problem ? t(`problems.${problem}`) : undefined}>
        <Button type="submit" size="large" wide disabled={isPending}>
          {t("save")}
        </Button>
      </FormActions>
    </form>
  );
}
