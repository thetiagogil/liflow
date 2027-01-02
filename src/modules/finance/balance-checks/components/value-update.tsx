"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { Dialog } from "@/shared/components/dialog";
import { useCloseDialog } from "@/shared/components/dialog-context";
import { FormActions } from "@/shared/components/form-actions";
import { MoneyField } from "@/shared/components/money-field";
import { showCents } from "@/shared/utils/money";
import { useSaveWithUndo } from "@/shared/utils/use-save";
import type { Account } from "../../accounts/domain/account";
import { saveCheck } from "../actions/balance-checks";

/** Says what an investment is worth now. The rest is a gain or a loss. */
export function ValueUpdate({ account }: { account: Account }) {
  const t = useTranslations("finance.valueUpdate");
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>{t("title")}</Button>
      <Dialog title={t("title")} open={open} onOpenChange={setOpen}>
        <ValueForm account={account} />
      </Dialog>
    </>
  );
}

function ValueForm({ account }: { account: Account }) {
  const t = useTranslations("finance.valueUpdate");
  const tCheck = useTranslations("finance.balanceCheck");
  const [worth, setWorth] = useState<number | null>(null);
  const { problem, isPending, submit } = useSaveWithUndo(
    saveCheck,
    useCloseDialog(),
  );

  const change = worth === null ? 0 : worth - account.balanceCents;
  const amount = showCents(Math.abs(change));

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <input type="hidden" name="account" value={account.id} />
      <input type="hidden" name="difference" value={change} />
      <MoneyField
        label={t("worth")}
        name="real"
        required
        hint={t("last", { amount: showCents(account.balanceCents) })}
        onCentsChange={setWorth}
      />
      <p role="status" className="font-medium empty:hidden">
        {change > 0 && t("gain", { amount })}
        {change < 0 && t("loss", { amount })}
      </p>
      <FormActions error={problem ? tCheck(`problems.${problem}`) : undefined}>
        <Button type="submit" size="large" wide disabled={isPending}>
          {t("save")}
        </Button>
      </FormActions>
    </form>
  );
}
