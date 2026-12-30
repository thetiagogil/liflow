import { useTranslations } from "next-intl";
import { Button } from "@/shared/components/button";
import { Card } from "@/shared/components/card";
import { EmptyMessage } from "@/shared/components/empty-message";
import { Figure } from "@/shared/components/figure";
import { PageHeader } from "@/shared/components/page-header";
import { showCents } from "@/shared/utils/money";
import type { EntryChoices } from "../../entries/domain/choices";
import { BudgetsCard } from "../../budgets/components/budgets-card";
import type { Budget } from "../../budgets/domain/limits";
import { addUpRepeats, repeatTypes, type Repeat } from "../domain/repeat";
import { DueRow } from "./due-row";
import { AddRepeat, RepeatRow } from "./repeat-editor";

type PlanPageProps = {
  /** Such as "2026-12-30". */
  today: string;
  repeats: Repeat[];
  budgets: Budget[];
  choices: Pick<EntryChoices, "accounts" | "categories">;
  /** The repeat a person came to confirm. */
  confirmId?: string;
};

/** Plano: what repeats, and how much can I spend? */
export function PlanPage({
  today,
  repeats,
  budgets,
  choices,
  confirmId,
}: PlanPageProps) {
  const t = useTranslations("finance.plan");
  const hasAccount = choices.accounts.some(({ isArchived }) => !isArchived);
  const due = repeats.filter(({ nextDay }) => nextDay <= today);
  const out = addUpRepeats(repeats.filter(({ type }) => type !== "income"));
  const back = addUpRepeats(repeats.filter(({ type }) => type === "income"));

  return (
    <div className="max-w-2xl">
      <PageHeader
        title={t("title")}
        actions={hasAccount && <AddRepeat choices={choices} />}
      />
      {repeats.length === 0 && (
        <EmptyMessage
          boxed
          title={t("emptyTitle")}
          detail={t(hasAccount ? "emptyDetail" : "firstAccount")}
          action={
            !hasAccount && (
              <Button href="/finance/accounts">{t("goToAccounts")}</Button>
            )
          }
        />
      )}
      {repeats.length > 0 && (
        <div className="flex flex-col gap-8">
          {due.length > 0 && (
            <Card title={t("due")}>
              <ul>
                {due.map((repeat) => (
                  <DueRow
                    // Its next date is another payment to confirm.
                    key={`${repeat.id} ${repeat.nextDay}`}
                    repeat={repeat}
                    accounts={choices.accounts}
                    startsOpen={repeat.id === confirmId}
                  />
                ))}
              </ul>
            </Card>
          )}
          <Card title={t("totals")} tone="finance">
            <dl className="flex flex-wrap gap-x-8 gap-y-3">
              <Figure name={t("outMonth")} value={showCents(out.monthCents)} />
              <Figure name={t("outYear")} value={showCents(out.yearCents)} />
              {back.yearCents > 0 && (
                <Figure
                  name={t("inMonth")}
                  value={showCents(back.monthCents)}
                />
              )}
            </dl>
          </Card>
          {repeatTypes.map((type) => {
            const some = repeats.filter((repeat) => repeat.type === type);
            if (some.length === 0) return null;

            return (
              <Card key={type} title={t(`groups.${type}`)}>
                <ul>
                  {some.map((repeat) => (
                    <RepeatRow key={repeat.id} {...{ repeat, choices }} />
                  ))}
                </ul>
              </Card>
            );
          })}
        </div>
      )}
      <div className="mt-8">
        <BudgetsCard budgets={budgets} categories={choices.categories} />
      </div>
    </div>
  );
}
