import { useTranslations } from "next-intl";
import { Button } from "@/shared/components/button";
import { Card } from "@/shared/components/card";
import { EmptyMessage } from "@/shared/components/empty-message";
import { Figure, Figures } from "@/shared/components/figure";
import { ListRow } from "@/shared/components/list-row";
import { MonthButtons } from "@/shared/components/month-buttons";
import { PageHeader } from "@/shared/components/page-header";
import { Tile } from "@/shared/components/tile";
import { addMonths, monthStart, showMonth } from "@/shared/utils/date";
import { showCents, showChange } from "@/shared/utils/money";
import { AccountList } from "../../accounts/components/account-list";
import { sumBalances } from "../../accounts/domain/account";
import { findLook } from "../../categories/domain/look";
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

  return (
    <div>
      <PageHeader
        title={t("summary.title")}
        actions={
          <>
            <p className="text-muted">
              {showMonth(start)} {start.slice(0, 4)}
            </p>
            <MonthButtons
              page="/finance"
              month={start}
              today={today}
              onlyPast
            />
          </>
        }
      />
      <div className="grid gap-4 @3xl:grid-cols-3">
        <div className="@3xl:col-span-3">
          <Figures>
            {free && (
              <Figure
                name={t("summary.free")}
                value={showCents(free.cents)}
                detail={
                  free.expectedCents > 0
                    ? t("summary.expected", {
                        amount: showCents(free.expectedCents),
                      })
                    : undefined
                }
              />
            )}
            {free && free.perDayCents > 0 && (
              <Figure
                name={t("summary.perDay", {
                  day: Number(free.lastDay.slice(8)),
                })}
                value={showCents(free.perDayCents)}
              />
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
          </Figures>
        </div>
        {/* On a computer, the month is on the left and today on the right. */}
        <div className="flex min-w-0 flex-col gap-4 *:last:grow @3xl:col-span-2 @3xl:only-of-type:col-span-3">
          {month.spentCents > 0 && (
            <Card title={t("summary.byDay")}>
              <DaysChart
                key={start}
                month={start}
                days={days}
                until={isNow ? Number(today.slice(8)) : days.length}
              />
            </Card>
          )}
          {spent.length > 0 && (
            <Card title={t("summary.byCategory")}>
              <ul className="grid items-start gap-x-8 @3xl:grid-cols-2 @3xl:*:border-t-0">
                {spent.map(({ id, name, cents, limitCents, before }) => (
                  <ListRow
                    key={id}
                    fromTop
                    picture={<Tile {...findLook(name)} />}
                    title={name ?? t("entries.noCategory")}
                    detail={[
                      limitCents !== null &&
                        t(
                          cents > limitCents ? "budgets.over" : "budgets.left",
                          {
                            limit: showCents(limitCents),
                            amount: showCents(Math.abs(limitCents - cents)),
                          },
                        ),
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
        </div>
        <div className="flex min-w-0 flex-col gap-4 *:last:grow empty:hidden">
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
          {isNow && open.length > 0 && (
            <Card title={t("accounts.title")} href="/finance/accounts">
              <p className="text-xl font-semibold wrap-anywhere">
                {showCents(sumBalances(open))}
              </p>
              <p className="mb-3 text-sm text-muted">{t("accounts.total")}</p>
              <AccountList accounts={open} />
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
