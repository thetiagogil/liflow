"use client";

import { Fields } from "@/shared/components/fields";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { Dialog } from "@/shared/components/dialog";
import { FormActions } from "@/shared/components/form-actions";
import { MoneyField } from "@/shared/components/money-field";
import { SelectField } from "@/shared/components/select-field";
import { TextField } from "@/shared/components/text-field";
import { useSave } from "@/shared/utils/use-save";
import { saveAccount } from "../actions/accounts";
import { accountKinds, type Account } from "../domain/account";

/** The button that adds an account, or changes this one, and its window. */
export function AccountEditor({ account }: { account?: Account }) {
  const t = useTranslations("finance.accounts");
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        look={account ? "soft" : "main"}
        icon={account ? undefined : "plus"}
        onClick={() => setOpen(true)}
      >
        {account ? t("edit") : t("add")}
      </Button>
      <Dialog
        title={account ? t("edit") : t("add")}
        open={open}
        onOpenChange={setOpen}
      >
        <AccountForm account={account} onSaved={() => setOpen(false)} />
      </Dialog>
    </>
  );
}

function AccountForm({
  account,
  onSaved,
}: {
  account?: Account;
  onSaved: () => void;
}) {
  const t = useTranslations("finance.accounts");
  const [name, setName] = useState(account?.name ?? "");
  const [kind, setKind] = useState<string>(account?.kind ?? "bank");
  const { problem, isPending, submit } = useSave(saveAccount, onSaved);

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      {account && <input type="hidden" name="id" value={account.id} />}
      <Fields>
        <TextField
          label={t("name")}
          name="name"
          autoComplete="off"
          maxLength={60}
          required
          value={name}
          onValueChange={setName}
        />
        {account ? (
          <input type="hidden" name="kind" value={kind} />
        ) : (
          <SelectField
            label={t("kind")}
            name="kind"
            options={accountKinds.map((value) => ({
              value,
              label: t(`kinds.${value}`),
            }))}
            value={kind}
            onValueChange={setKind}
          />
        )}
        <MoneyField
          label={t("starting")}
          name="starting"
          canBeNegative
          hint={t("startingHint")}
          defaultCents={account?.startingCents}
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
