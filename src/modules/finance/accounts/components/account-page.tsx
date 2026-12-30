import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Figure } from "@/shared/components/figure";
import { PageHeader } from "@/shared/components/page-header";
import { showDay } from "@/shared/utils/date";
import { showCents, showChange } from "@/shared/utils/money";
import type { Account } from "../domain/account";
import { AccountEditor } from "./account-editor";
import { ArchiveButton } from "./archive-button";

type AccountPageProps = {
  account: Account;
  /** The button that compares it with the real one. */
  check?: ReactNode;
  /** What an investment won or lost since the start. */
  gainedCents: number;
};

/** One account: its balance, and what a person can do with it. */
export function AccountPage({ account, check, gainedCents }: AccountPageProps) {
  const t = useTranslations("finance.accounts");
  const kind = t(`kinds.${account.kind}`);

  const isInvestment = account.kind === "investment";

  return (
    <div className="max-w-2xl">
      <PageHeader
        back={{ label: t("all"), href: "/finance/accounts" }}
        title={account.name}
        detail={account.isArchived ? t("archivedKind", { kind }) : kind}
        actions={
          <>
            {check}
            <AccountEditor account={account} />
            <ArchiveButton account={account} />
          </>
        }
      />
      <p className="text-sm text-muted">
        {t(isInvestment ? "worth" : "balance")}
      </p>
      <p className="text-xl font-medium">{showCents(account.balanceCents)}</p>
      {account.checkedOn && (
        <p className="text-sm text-muted">
          {t(isInvestment ? "valuedOn" : "checkedOn", {
            day: showDay(account.checkedOn),
          })}
        </p>
      )}
      {isInvestment && (
        <dl className="mt-6 flex flex-wrap gap-x-12 gap-y-4">
          <Figure
            name={t("putIn")}
            value={showCents(account.balanceCents - gainedCents)}
          />
          <Figure name={t("gained")} value={showChange(gainedCents)} />
        </dl>
      )}
    </div>
  );
}
