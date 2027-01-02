import { useTranslations } from "next-intl";
import { Card } from "@/shared/components/card";
import { EmptyMessage } from "@/shared/components/empty-message";
import { PageHeader } from "@/shared/components/page-header";
import { ShareBar } from "@/shared/components/share-bar";
import { showCents } from "@/shared/utils/money";
import { accountLooks, sumBalances, type Account } from "../domain/account";
import { AccountEditor } from "./account-editor";
import { AccountList } from "./account-list";

/** Contas: where is my money? */
export function AccountsPage({ accounts }: { accounts: Account[] }) {
  const t = useTranslations("finance.accounts");
  const open = accounts.filter(({ isArchived }) => !isArchived);
  const archived = accounts.filter(({ isArchived }) => isArchived);
  const parts = open.filter(({ balanceCents }) => balanceCents > 0);

  return (
    <div>
      <PageHeader
        narrow
        title={t("title")}
        answer={
          open.length > 0
            ? { name: t("allTogether"), value: showCents(sumBalances(open)) }
            : undefined
        }
        actions={<AccountEditor />}
      />
      <div className="grid gap-5 *:min-w-0">
        {open.length > 0 ? (
          <>
            {parts.length > 1 && (
              <ShareBar
                parts={parts.map(({ kind, balanceCents }) => ({
                  size: balanceCents,
                  colour: accountLooks[kind].colour,
                }))}
              />
            )}
            <Card title={t("open")}>
              <AccountList accounts={open} />
            </Card>
          </>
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
