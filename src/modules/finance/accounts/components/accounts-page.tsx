import { useTranslations } from "next-intl";
import { Card } from "@/shared/components/card";
import { EmptyMessage } from "@/shared/components/empty-message";
import { PageHeader } from "@/shared/components/page-header";
import type { Account } from "../domain/account";
import { AccountEditor } from "./account-editor";
import { AccountList } from "./account-list";

/** Contas: where is my money? */
export function AccountsPage({ accounts }: { accounts: Account[] }) {
  const t = useTranslations("finance.accounts");
  const open = accounts.filter(({ isArchived }) => !isArchived);
  const archived = accounts.filter(({ isArchived }) => isArchived);

  return (
    <div className="max-w-2xl">
      <PageHeader title={t("title")} actions={<AccountEditor />} />
      <div className="flex flex-col gap-8">
        {open.length > 0 ? (
          <Card title={t("open")} tone="finance">
            <AccountList accounts={open} />
          </Card>
        ) : (
          <EmptyMessage
            boxed
            title={t("emptyTitle")}
            detail={t("emptyDetail")}
          />
        )}
        {archived.length > 0 && (
          <Card title={t("archived")}>
            <AccountList accounts={archived} />
          </Card>
        )}
      </div>
    </div>
  );
}
