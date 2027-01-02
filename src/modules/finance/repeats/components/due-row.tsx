"use client";

import { Fields } from "@/shared/components/fields";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/shared/components/button";
import { Dialog } from "@/shared/components/dialog";
import { FormActions } from "@/shared/components/form-actions";
import { ListRow } from "@/shared/components/list-row";
import { MoneyField } from "@/shared/components/money-field";
import { SelectField } from "@/shared/components/select-field";
import { TextField } from "@/shared/components/text-field";
import { showBriefDay } from "@/shared/utils/date";
import { showCents } from "@/shared/utils/money";
import { saveWithNotice } from "@/shared/utils/notice";
import { useSaveWithUndo } from "@/shared/utils/use-save";
import type { Account } from "../../accounts/domain/account";
import { confirmRepeat, skipRepeat, unskipRepeat } from "../actions/repeats";
import type { Repeat } from "../domain/repeat";

type DueRowProps = {
  repeat: Repeat;
  accounts: Account[];
  /** Opens the window at once, when a person comes from Início to do it. */
  startsOpen: boolean;
};

/** A payment whose day has come, to confirm or skip. */
export function DueRow({ repeat, accounts, startsOpen }: DueRowProps) {
  const t = useTranslations("finance.plan");
  const router = useRouter();
  const [open, setOpen] = useState(startsOpen);

  function close() {
    setOpen(false);
    // Without the address that opened it, so it doesn't open again.
    if (startsOpen) router.replace("/finance/plan");
  }

  return (
    <>
      <ListRow
        title={repeat.name}
        detail={t("dueOn", { day: showBriefDay(repeat.nextDay) })}
        value={showCents(repeat.cents)}
        action={
          <Button look="soft" onClick={() => setOpen(true)}>
            {t("confirm")}
          </Button>
        }
      />
      <Dialog
        title={repeat.name}
        open={open}
        onOpenChange={(next) => (next ? setOpen(true) : close())}
      >
        <ConfirmForm {...{ repeat, accounts }} onSaved={close} />
      </Dialog>
    </>
  );
}

function ConfirmForm({
  repeat,
  accounts,
  onSaved,
}: Pick<DueRowProps, "accounts" | "repeat"> & { onSaved: () => void }) {
  const t = useTranslations("finance.plan");
  const tEntries = useTranslations("finance.entries");
  const [account, setAccount] = useState(repeat.accountId);
  const [day, setDay] = useState(repeat.nextDay);
  const { problem, isPending, submit } = useSaveWithUndo(
    confirmRepeat,
    onSaved,
  );
  const [, startSkipping] = useTransition();

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <input type="hidden" name="id" value={repeat.id} />
      <input type="hidden" name="dueDay" value={repeat.nextDay} />
      <p className="text-muted">
        {t(repeat.type === "income" ? "cameIn" : "wentOut")}
      </p>
      <MoneyField
        label={tEntries("amount")}
        name="amount"
        required
        defaultCents={repeat.cents}
      />
      <Fields>
        <SelectField
          label={tEntries("account")}
          name="account"
          options={accounts
            .filter(
              ({ id, isArchived }) => !isArchived || id === repeat.accountId,
            )
            .map(({ id, name }) => ({ value: id, label: name }))}
          value={account}
          onValueChange={setAccount}
        />
        <TextField
          label={tEntries("day")}
          name="day"
          type="date"
          required
          value={day}
          onValueChange={setDay}
        />
      </Fields>
      <FormActions error={problem ? t(`problems.${problem}`) : undefined}>
        <Button type="submit" size="large" wide disabled={isPending}>
          {t("confirm")}
        </Button>
        <Button
          look="plain"
          wide
          disabled={isPending}
          onClick={() => {
            onSaved();
            startSkipping(() =>
              saveWithNotice(
                skipRepeat.bind(null, repeat.id, repeat.nextDay),
                unskipRepeat.bind(null, repeat.id, repeat.nextDay),
              ),
            );
          }}
        >
          {t("skip")}
        </Button>
      </FormActions>
    </form>
  );
}
