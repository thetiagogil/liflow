"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { ChoiceField } from "@/shared/components/choice-field";
import { ConfirmButton } from "@/shared/components/confirm-button";
import { Dialog } from "@/shared/components/dialog";
import { FormError } from "@/shared/components/form-error";
import { ListRow } from "@/shared/components/list-row";
import { MoneyField } from "@/shared/components/money-field";
import { SelectField } from "@/shared/components/select-field";
import { TextField } from "@/shared/components/text-field";
import { showDay, today } from "@/shared/utils/date";
import { showCents } from "@/shared/utils/money";
import { useSave } from "@/shared/utils/use-save";
import type { EntryChoices } from "../../entries/domain/choices";
import { deleteRepeat, saveRepeat } from "../actions/repeats";
import { repeatSteps, repeatTypes, type Repeat } from "../domain/repeat";

type Choices = Pick<EntryChoices, "accounts" | "categories">;

/** The button that adds something that repeats, and its window. */
export function AddRepeat({ choices }: { choices: Choices }) {
  const t = useTranslations("finance.plan");
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button icon="plus" onClick={() => setOpen(true)}>
        {t("add")}
      </Button>
      <Dialog title={t("addTitle")} open={open} onOpenChange={setOpen}>
        <RepeatForm choices={choices} onSaved={() => setOpen(false)} />
      </Dialog>
    </>
  );
}

type RepeatRowProps = { repeat: Repeat; choices: Choices };

/** Something that repeats, in the list. It opens the window that changes it. */
export function RepeatRow({ repeat, choices }: RepeatRowProps) {
  const t = useTranslations("finance.plan");
  const [open, setOpen] = useState(false);

  return (
    <>
      <ListRow
        title={repeat.name}
        detail={t("next", {
          every: t(`steps.${repeat.every}`),
          day: showDay(repeat.nextDay),
        })}
        value={showCents(repeat.cents)}
        onOpen={() => setOpen(true)}
      />
      <Dialog title={t("editTitle")} open={open} onOpenChange={setOpen}>
        <div className="flex flex-col gap-5">
          <RepeatForm {...{ repeat, choices }} onSaved={() => setOpen(false)} />
          <div>
            <ConfirmButton
              title={t("deleteTitle")}
              detail={t("deleteDetail")}
              onConfirm={() => deleteRepeat(repeat.id)}
            >
              {t("delete")}
            </ConfirmButton>
          </div>
        </div>
      </Dialog>
    </>
  );
}

function RepeatForm({
  repeat,
  choices: { accounts, categories },
  onSaved,
}: {
  repeat?: Repeat;
  choices: Choices;
  onSaved: () => void;
}) {
  const t = useTranslations("finance.plan");
  const tEntries = useTranslations("finance.entries");
  const openAccounts = accounts.filter(
    ({ id, isArchived }) => !isArchived || id === repeat?.accountId,
  );
  const [type, setType] = useState<string>(repeat?.type ?? "subscription");
  const [name, setName] = useState(repeat?.name ?? "");
  const [every, setEvery] = useState<string>(repeat?.every ?? "month");
  const [nextDay, setNextDay] = useState(repeat?.nextDay ?? today());
  const [account, setAccount] = useState(
    repeat?.accountId ?? openAccounts[0]?.id ?? "",
  );
  const [category, setCategory] = useState(repeat?.categoryId ?? "");
  const { problem, isPending, submit } = useSave(saveRepeat, onSaved);

  const kind = type === "income" ? "income" : "expense";
  const openCategories = categories.filter(
    (one) => one.kind === kind && (!one.isHidden || one.id === category),
  );

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      {repeat && (
        <>
          <input type="hidden" name="id" value={repeat.id} />
          <input type="hidden" name="oldNextDay" value={repeat.nextDay} />
          <input type="hidden" name="oldEvery" value={repeat.every} />
        </>
      )}
      <ChoiceField
        label={t("type")}
        name="type"
        options={repeatTypes.map((value) => ({
          value,
          label: t(`types.${value}`),
        }))}
        value={type}
        onValueChange={(next) => {
          // A category is only for one kind.
          if ((next === "income") !== (type === "income")) setCategory("");
          setType(next);
        }}
      />
      <TextField
        label={t("name")}
        name="name"
        autoComplete="off"
        maxLength={60}
        required
        value={name}
        onValueChange={setName}
      />
      <MoneyField
        label={tEntries("amount")}
        name="amount"
        required
        defaultCents={repeat?.cents}
      />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] gap-5">
        <SelectField
          label={t("every")}
          name="every"
          options={repeatSteps.map((value) => ({
            value,
            label: t(`steps.${value}`),
          }))}
          value={every}
          onValueChange={setEvery}
        />
        <TextField
          label={t("nextDay")}
          name="nextDay"
          type="date"
          required
          value={nextDay}
          onValueChange={setNextDay}
        />
        <SelectField
          label={tEntries("account")}
          name="account"
          options={openAccounts.map((one) => ({
            value: one.id,
            label: one.name,
          }))}
          value={account}
          onValueChange={setAccount}
        />
        <SelectField
          label={tEntries("category")}
          name="category"
          options={[
            { value: "", label: tEntries("noCategory") },
            ...openCategories.map((one) => ({
              value: one.id,
              label: one.name,
            })),
          ]}
          value={category}
          onValueChange={setCategory}
        />
      </div>
      <FormError>{problem ? t(`problems.${problem}`) : undefined}</FormError>
      <Button type="submit" size="large" wide disabled={isPending}>
        {t("save")}
      </Button>
    </form>
  );
}
