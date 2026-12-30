import { useTranslations } from "next-intl";
import { Button } from "@/shared/components/button";
import { Card } from "@/shared/components/card";
import { EmptyMessage } from "@/shared/components/empty-message";
import { PageHeader } from "@/shared/components/page-header";
import { showCents } from "@/shared/utils/money";
import { AccountList } from "../../accounts/components/account-list";
import { sumBalances, type Account } from "../../accounts/domain/account";

/** Resumo: how is my month going? */
export function SummaryPage({ accounts }: { accounts: Account[] }) {
  const t = useTranslations("finance");
  const open = accounts.filter(({ isArchived }) => !isArchived);

  return (
    <div className="max-w-2xl">
      <PageHeader title={t("summary.title")} />
      {open.length > 0 ? (
        <Card
          title={t("accounts.title")}
          tone="finance"
          href="/finance/accounts"
        >
          <p className="text-xl font-medium">{showCents(sumBalances(open))}</p>
          <p className="mb-3 text-sm text-muted">{t("accounts.total")}</p>
          <AccountList accounts={open} />
        </Card>
      ) : (
        <EmptyMessage
          boxed
          title={t("accounts.emptyTitle")}
          detail={t("accounts.emptyDetail")}
          action={
            <Button href="/finance/accounts">
              {t("accounts.goToAccounts")}
            </Button>
          }
        />
      )}
    </div>
  );
}
