import { useTranslations } from "next-intl";
import { PageHeader } from "@/shared/components/page-header";
import { showCents } from "@/shared/utils/money";
import type { Account } from "../domain/account";
import { AccountEditor } from "./account-editor";
import { ArchiveButton } from "./archive-button";

/** One account: its balance, and what a person can do with it. */
export function AccountPage({ account }: { account: Account }) {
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
            <AccountEditor account={account} />
            <ArchiveButton account={account} />
          </>
        }
      />
      <p className="text-sm text-muted">{t("balance")}</p>
      <p className="text-xl font-medium">{showCents(account.balanceCents)}</p>
    </div>
  );
}
