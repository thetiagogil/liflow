import { useTranslations } from "next-intl";
import { Button } from "@/shared/components/button";
import { Card } from "@/shared/components/card";
import { EmptyMessage } from "@/shared/components/empty-message";
import { Figure, Figures } from "@/shared/components/figure";
import { ListRow } from "@/shared/components/list-row";
import { MonthButtons } from "@/shared/components/month-buttons";
import { PageHeader } from "@/shared/components/page-header";
import { Tile } from "@/shared/components/tile";
import {
  addMonths,
  monthEnd,
  monthStart,
  showMonth,
} from "@/shared/utils/date";
import { showCents, showChange } from "@/shared/utils/money";
import { AccountList } from "../../accounts/components/account-list";
import { sumBalances } from "../../accounts/domain/account";
import { findLook } from "../../categories/domain/look";
import type { EntryChoices } from "../../entries/domain/choices";
import { DebtsCard } from "../../splits/components/debts-card";
import type { FreeMoney } from "../../budgets/domain/free";
import { compareWithLimits, type Budget } from "../../budgets/domain/limits";
import type { Before, Month } from "../domain/month";
import { entriesHref, noCategory } from "../../entries/domain/filters";
import { DaysChart } from "./days-chart";
import { SpentRow } from "./spent-row";

type SummaryPageProps = {
  /** Such as "2026-12-30". */
  today: string;
  /** The first day of the month on screen. */
  start: string;
  choices: EntryChoices;
  month: Month;
  /** What was spent on each day of the month. */
  days: number[];
  /** What is left to spend, in a month with some income. */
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
      <div>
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

  // The year only when it is not this one.
  const name = showMonth(start).toLowerCase();
  const monthName =
    start.slice(0, 4) === today.slice(0, 4)
      ? name
      : `${name} ${start.slice(0, 4)}`;
  const answer = free
    ? {
        name: t("summary.free", { month: monthName }),
        value: showCents(free.cents),
        detail: [
          free.perDayCents > 0 &&
            free.lastDay !== today &&
            t("summary.perDay", {
              amount: showCents(free.perDayCents),
              day: Number(free.lastDay.slice(8)),
            }),
          free.expectedCents > 0 &&
            t("summary.expected", { amount: showCents(free.expectedCents) }),
        ]
          .filter(Boolean)
          .join(". "),
      }
    : {
        name: t("summary.spentIn", { month: monthName }),
        value: showCents(month.spentCents),
        detail: compare(month.spentBefore),
      };

  return (
    <div>
      <PageHeader
        title={t("summary.title")}
        answer={answer}
        actions={
          <MonthButtons page="/finance" month={start} today={today} onlyPast />
        }
        chart={
          month.spentCents > 0 && (
            <DaysChart
              key={start}
              month={start}
              days={days}
              until={isNow ? Number(today.slice(8)) : days.length}
            />
          )
        }
      >
        <Figures>
          {free && (
            <Figure
              name={t("summary.spent")}
              value={showCents(month.spentCents)}
              more={compare(month.spentBefore)}
            />
          )}
          <Figure
            name={t("summary.received")}
            value={showCents(month.receivedCents)}
            more={compare(month.receivedBefore)}
          />
        </Figures>
      </PageHeader>
      {/* On a computer, the month is on the left and today on the right. */}
      <div className="grid items-start gap-5 *:min-w-0 @3xl:grid-cols-[1.35fr_1fr]">
        {spent.length > 0 && (
          <Card title={t("summary.byCategory")}>
            <ul>
              {spent.map(({ id, name, cents, limitCents, before }) => (
                <SpentRow
                  key={id}
                  picture={<Tile {...findLook(name)} />}
                  title={name ?? t("entries.noCategory")}
                  detail={
                    limitCents === null
                      ? undefined
                      : t(
                          cents > limitCents ? "budgets.over" : "budgets.left",
                          { amount: showCents(Math.abs(limitCents - cents)) },
                        )
                  }
                  isWrong={limitCents !== null && cents > limitCents}
                  value={showCents(cents)}
                  more={[
                    limitCents !== null &&
                      t("summary.limit", { amount: showCents(limitCents) }),
                    compare(before),
                  ].filter((line) => typeof line === "string")}
                  href={entriesHref({
                    category: id ?? noCategory,
                    from: start,
                    to: monthEnd(start),
                  })}
                />
              ))}
            </ul>
          </Card>
        )}
        <div className="flex flex-col gap-5 empty:hidden @3xl:only:col-span-2">
          {isNow && open.length > 0 && (
            <Card
              title={t("accounts.title")}
              value={showCents(sumBalances(open))}
              href="/finance/accounts"
            >
              <AccountList accounts={open} />
            </Card>
          )}
          {isNow && <DebtsCard choices={choices} />}
          {investments.length > 0 && (
            <Card title={t("summary.investments")}>
              <ul>
                {isNow && (
                  <ListRow
                    title={t("accounts.worth")}
                    value={showCents(sumBalances(investments))}
                  />
                )}
                <ListRow
                  title={t("summary.gained")}
                  value={showChange(gainedCents)}
                />
              </ul>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
