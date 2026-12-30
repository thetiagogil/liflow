"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { Dialog } from "@/shared/components/dialog";
import { FormError } from "@/shared/components/form-error";
import { MoneyField } from "@/shared/components/money-field";
import { centsToText, showCents } from "@/shared/utils/money";
import { useSave } from "@/shared/utils/use-save";
import type { Account } from "../../accounts/domain/account";
import type { Category } from "../../categories/domain/category";
import { EntryForm } from "../../entries/components/entry-form";
import { saveCheck } from "../actions/balance-checks";

type BalanceCheckProps = {
  account: Account;
  accounts: Account[];
  categories: Category[];
  /** Opens at once, when a person comes from Início to do it. */
  startsOpen: boolean;
};

/** Compares an account with the real one, and helps to find what is missing. */
export function BalanceCheck({
  account,
  accounts,
  categories,
  startsOpen,
}: BalanceCheckProps) {
  const t = useTranslations("finance.balanceCheck");
  const [open, setOpen] = useState(startsOpen);
  const [real, setReal] = useState<number | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  const difference = real === null ? null : real - account.balanceCents;

  function changeOpen(next: boolean) {
    setOpen(next);
    setReal(null);
    setIsAdding(false);
  }

  return (
    <>
      <Button onClick={() => changeOpen(true)}>{t("title")}</Button>
      <Dialog
        title={isAdding ? t("addMissing") : t("title")}
        open={open}
        onOpenChange={changeOpen}
      >
        {isAdding && difference !== null ? (
          <EntryForm
            accounts={accounts}
            categories={categories}
            firstAccountId={account.id}
            start={{
              kind: difference > 0 ? "income" : "expense",
              cents: Math.abs(difference),
            }}
            onSaved={() => setIsAdding(false)}
          />
        ) : (
          <CheckForm
            account={account}
            real={real}
            onRealChange={setReal}
            onAdd={() => setIsAdding(true)}
            onSaved={() => changeOpen(false)}
          />
        )}
      </Dialog>
    </>
  );
}

function CheckForm({
  account,
  real,
  onRealChange,
  onAdd,
  onSaved,
}: {
  account: Account;
  real: number | null;
  onRealChange: (cents: number | null) => void;
  onAdd: () => void;
  onSaved: () => void;
}) {
  const t = useTranslations("finance.balanceCheck");
  const { problem, isPending, submit, send } = useSave(saveCheck, onSaved);
  const difference = real === null ? null : real - account.balanceCents;
  const isMissing = difference !== null && difference !== 0;

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        // The Enter key never saves a difference without asking.
        if (!isMissing) return submit(event);
        event.preventDefault();
        onAdd();
      }}
    >
      <input type="hidden" name="account" value={account.id} />
      <input type="hidden" name="difference" value={difference ?? 0} />
      <MoneyField
        label={t("real", { account: account.name })}
        name="real"
        required
        canBeNegative
        hint={t("inApp", { amount: showCents(account.balanceCents) })}
        defaultCents={real ?? undefined}
        onCentsChange={onRealChange}
      />
      <div role="status">
        {difference === 0 && <p className="font-semibold">{t("right")}</p>}
        {isMissing && (
          <>
            <p className="font-semibold">
              {t("missing", { amount: showCents(Math.abs(difference)) })}
            </p>
            <p className="text-muted">
              {difference > 0 ? t("cameIn") : t("wentOut")}
            </p>
          </>
        )}
      </div>
      <FormError>{problem ? t(`problems.${problem}`) : undefined}</FormError>
      <div className="flex flex-col gap-3">
        <Button type="submit" size="large" wide disabled={isPending}>
          {isMissing ? t("addMissing") : t("confirm")}
        </Button>
        {real !== null && isMissing && (
          <Button
            look="soft"
            size="large"
            wide
            disabled={isPending}
            onClick={() => {
              const form = new FormData();
              form.set("account", account.id);
              form.set("real", centsToText(real));
              form.set("difference", String(difference));
              send(form);
            }}
          >
            {t("saveUntracked")}
          </Button>
        )}
      </div>
    </form>
  );
}
