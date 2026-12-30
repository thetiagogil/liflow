import { useTranslations } from "next-intl";
import { Button } from "@/shared/components/button";
import { Card } from "@/shared/components/card";
import { EmptyMessage } from "@/shared/components/empty-message";
import { Figure } from "@/shared/components/figure";
import { ListRow } from "@/shared/components/list-row";
import { PageHeader } from "@/shared/components/page-header";
import { showShortDay } from "@/shared/utils/date";
import { showCents, showChange } from "@/shared/utils/money";
import { AccountList } from "../../accounts/components/account-list";
import { sumBalances } from "../../accounts/domain/account";
import type { EntryChoices } from "../../entries/domain/choices";
import { DebtsCard } from "../../splits/components/debts-card";
import type { FreeMoney } from "../../budgets/domain/free";
import { compareWithLimits, type Budget } from "../../budgets/domain/limits";
import type { Month } from "../server/month";

type SummaryPageProps = {
  choices: EntryChoices;
  /** The name of the month, such as "Dezembro". */
  monthName: string;
  month: Month;
  /** What is left to spend, once some money came in. */
  free: FreeMoney | null;
  budgets: Budget[];
  /** What investments won this month, less what they lost. */
  gainedCents: number;
};

/** Resumo: how is my month going? */
export function SummaryPage({
  choices,
  monthName,
  month,
  free,
  budgets,
  gainedCents,
}: SummaryPageProps) {
  const t = useTranslations("finance");
  const { accounts, people } = choices;
  const open = accounts.filter(({ isArchived }) => !isArchived);
  const investments = open.filter(({ kind }) => kind === "investment");
  const spent = compareWithLimits(
    month.categories,
    budgets,
    choices.categories,
  );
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
          <dl className="flex flex-wrap gap-x-8 gap-y-4">
            {free && (
              <>
                <Figure
                  name={t("summary.free")}
                  value={showCents(free.cents)}
                />
                {free.perDayCents > 0 && (
                  <Figure
                    name={t("summary.perDay", {
                      day: showShortDay(free.lastDay),
                    })}
                    value={showCents(free.perDayCents)}
                  />
                )}
              </>
            )}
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
        {spent.length > 0 && (
          <Card title={t("summary.byCategory")}>
            <ul>
              {spent.map(({ id, name, cents, limitCents }) => (
                <ListRow
                  key={id}
                  title={name ?? t("entries.noCategory")}
                  detail={
                    limitCents === null
                      ? undefined
                      : t(
                          cents > limitCents ? "budgets.over" : "budgets.left",
                          {
                            limit: showCents(limitCents),
                            amount: showCents(Math.abs(limitCents - cents)),
                          },
                        )
                  }
                  value={showCents(cents)}
                  progress={
                    limitCents === null ? undefined : cents / limitCents
                  }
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
