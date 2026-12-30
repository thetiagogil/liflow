import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { PageHeader } from "@/shared/components/page-header";
import { showDay } from "@/shared/utils/date";
import { showCents } from "@/shared/utils/money";
import type { Account } from "../domain/account";
import { AccountEditor } from "./account-editor";
import { ArchiveButton } from "./archive-button";

type AccountPageProps = {
  account: Account;
  /** The button that compares it with the real one. */
  check?: ReactNode;
};

/** One account: its balance, and what a person can do with it. */
export function AccountPage({ account, check }: AccountPageProps) {
  const t = useTranslations("finance.accounts");
  const kind = t(`kinds.${account.kind}`);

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
      <p className="text-sm text-muted">{t("balance")}</p>
      <p className="text-xl font-medium">{showCents(account.balanceCents)}</p>
      {account.checkedOn && (
        <p className="text-sm text-muted">
          {t("checkedOn", { day: showDay(account.checkedOn) })}
        </p>
      )}
    </div>
  );
}
