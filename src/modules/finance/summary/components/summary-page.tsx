import { useTranslations } from "next-intl";
import { Button } from "@/shared/components/button";
import { Card } from "@/shared/components/card";
import { EmptyMessage } from "@/shared/components/empty-message";
import { Figure } from "@/shared/components/figure";
import { ListRow } from "@/shared/components/list-row";
import { MonthButtons } from "@/shared/components/month-buttons";
import { PageHeader } from "@/shared/components/page-header";
import {
  addMonths,
  monthStart,
  showMonth,
  showShortDay,
} from "@/shared/utils/date";
import { showCents, showChange } from "@/shared/utils/money";
import { AccountList } from "../../accounts/components/account-list";
import { sumBalances } from "../../accounts/domain/account";
import type { EntryChoices } from "../../entries/domain/choices";
import { DebtsCard } from "../../splits/components/debts-card";
import type { FreeMoney } from "../../budgets/domain/free";
import { compareWithLimits, type Budget } from "../../budgets/domain/limits";
import type { Before, Month } from "../domain/month";
import { DaysChart } from "./days-chart";

type SummaryPageProps = {
  /** Such as "2026-12-30". */
  today: string;
  /** The first day of the month on screen. */
  start: string;
  choices: EntryChoices;
  month: Month;
  /** What was spent on each day of the month. */
  days: number[];
  /** What is left to spend, once some money came in. */
  free: FreeMoney | null;
  budgets: Budget[];
  /** What investments won in the month, less what they lost. */
  gainedCents: number;
};

/**
 * Resumo: how is my month going? A month that ended shows only what is its own,
 * and not the accounts and debts, which are always the ones of today.
 */
export function SummaryPage({
  today,
  start,
  choices,
  month,
  days,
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
  const isNow = start === monthStart(today);
  const compare = (before: Before | null) =>
    before
      ? t("summary.before", {
          month: showMonth(addMonths(start, -1)),
          last: showCents(before.lastCents),
          count: before.months,
          average: showCents(before.averageCents),
        })
      : undefined;
  const hasMonth = month.spentCents > 0 || month.receivedCents > 0;

  if (open.length === 0 && people.length === 0 && !hasMonth && isNow) {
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
      <PageHeader
        title={t("summary.title")}
        actions={
          <MonthButtons page="/finance" month={start} today={today} onlyPast />
        }
      />
      <div className="flex flex-col gap-8">
        <Card
          title={`${showMonth(start)} ${isNow ? "" : start.slice(0, 4)}`.trim()}
          tone="finance"
        >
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
              detail={compare(month.spentBefore)}
            />
            <Figure
              name={t("summary.received")}
              value={showCents(month.receivedCents)}
              detail={compare(month.receivedBefore)}
            />
          </dl>
        </Card>
        {month.spentCents > 0 && (
          <Card title={t("summary.byDay")}>
            <DaysChart key={start} month={start} days={days} />
          </Card>
        )}
        {spent.length > 0 && (
          <Card title={t("summary.byCategory")}>
            <ul>
              {spent.map(({ id, name, cents, limitCents, before }) => (
                <ListRow
                  key={id}
                  title={name ?? t("entries.noCategory")}
                  detail={[
                    limitCents !== null &&
                      t(cents > limitCents ? "budgets.over" : "budgets.left", {
                        limit: showCents(limitCents),
                        amount: showCents(Math.abs(limitCents - cents)),
                      }),
                    compare(before),
                  ]
                    .filter(Boolean)
                    .join(". ")}
                  value={showCents(cents)}
                  progress={
                    limitCents === null ? undefined : cents / limitCents
                  }
                />
              ))}
            </ul>
          </Card>
        )}
        {isNow && <DebtsCard choices={choices} />}
        {investments.length > 0 && (
          <Card title={t("summary.investments")}>
            <dl className="flex flex-wrap gap-x-12 gap-y-4">
              {isNow && (
                <Figure
                  name={t("accounts.worth")}
                  value={showCents(sumBalances(investments))}
                />
              )}
              <Figure
                name={t("summary.gained")}
                value={showChange(gainedCents)}
              />
            </dl>
          </Card>
        )}
        {isNow && open.length > 0 && (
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
