import { useTranslations } from "next-intl";
import { Button } from "@/shared/components/button";
import { Card } from "@/shared/components/card";
import { EmptyMessage } from "@/shared/components/empty-message";
import { ListRow } from "@/shared/components/list-row";
import { PageHeader } from "@/shared/components/page-header";
import { showCents } from "@/shared/utils/money";
import { AccountList } from "../../accounts/components/account-list";
import { sumBalances, type Account } from "../../accounts/domain/account";
import type { Month } from "../server/month";

type SummaryPageProps = {
  accounts: Account[];
  /** The name of the month, such as "Dezembro". */
  monthName: string;
  month: Month;
};

/** Resumo: how is my month going? */
export function SummaryPage({ accounts, monthName, month }: SummaryPageProps) {
  const t = useTranslations("finance");
  const open = accounts.filter(({ isArchived }) => !isArchived);
  const hasMonth = month.spentCents > 0 || month.receivedCents > 0;

  if (open.length === 0 && !hasMonth) {
    return (
      <div className="max-w-2xl">
        <PageHeader title={t("summary.title")} />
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
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <PageHeader title={t("summary.title")} />
      <div className="flex flex-col gap-8">
        <Card title={monthName} tone="finance">
          <dl className="flex flex-wrap gap-x-12 gap-y-4">
            {[
              [t("summary.spent"), month.spentCents] as const,
              [t("summary.received"), month.receivedCents] as const,
            ].map(([name, cents]) => (
              <div key={name}>
                <dt className="text-sm text-muted">{name}</dt>
                <dd className="text-xl font-medium">{showCents(cents)}</dd>
              </div>
            ))}
          </dl>
        </Card>
        {month.categories.length > 0 && (
          <Card title={t("summary.byCategory")}>
            <ul>
              {month.categories.map(({ name, cents }) => (
                <ListRow
                  key={name}
                  title={name ?? t("entries.noCategory")}
                  value={showCents(cents)}
                />
              ))}
            </ul>
          </Card>
        )}
        {open.length > 0 && (
          <Card title={t("accounts.title")} href="/finance/accounts">
            <p className="text-xl font-medium">
              {showCents(sumBalances(open))}
            </p>
            <p className="mb-3 text-sm text-muted">{t("accounts.total")}</p>
            <AccountList accounts={open} />
          </Card>
        )}
      </div>
    </div>
  );
}
