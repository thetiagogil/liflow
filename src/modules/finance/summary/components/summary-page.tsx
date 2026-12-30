import { useTranslations } from "next-intl";
import { Button } from "@/shared/components/button";
import { Card } from "@/shared/components/card";
import { EmptyMessage } from "@/shared/components/empty-message";
import { Figure } from "@/shared/components/figure";
import { ListRow } from "@/shared/components/list-row";
import { PageHeader } from "@/shared/components/page-header";
import { showCents, showChange } from "@/shared/utils/money";
import { AccountList } from "../../accounts/components/account-list";
import { sumBalances } from "../../accounts/domain/account";
import type { EntryChoices } from "../../entries/domain/choices";
import { DebtsCard } from "../../splits/components/debts-card";
import type { Month } from "../server/month";

type SummaryPageProps = {
  choices: EntryChoices;
  /** The name of the month, such as "Dezembro". */
  monthName: string;
  month: Month;
  /** What investments won this month, less what they lost. */
  gainedCents: number;
};

/** Resumo: how is my month going? */
export function SummaryPage({
  choices,
  monthName,
  month,
  gainedCents,
}: SummaryPageProps) {
  const t = useTranslations("finance");
  const { accounts, people } = choices;
  const open = accounts.filter(({ isArchived }) => !isArchived);
  const investments = open.filter(({ kind }) => kind === "investment");
  const hasMonth = month.spentCents > 0 || month.receivedCents > 0;

  if (open.length === 0 && people.length === 0 && !hasMonth) {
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
            <Figure
              name={t("summary.spent")}
              value={showCents(month.spentCents)}
            />
            <Figure
              name={t("summary.received")}
              value={showCents(month.receivedCents)}
            />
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
        <DebtsCard choices={choices} />
        {investments.length > 0 && (
          <Card title={t("summary.investments")}>
            <dl className="flex flex-wrap gap-x-12 gap-y-4">
              <Figure
                name={t("accounts.worth")}
                value={showCents(sumBalances(investments))}
              />
              <Figure
                name={t("summary.gained")}
                value={showChange(gainedCents)}
              />
            </dl>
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
