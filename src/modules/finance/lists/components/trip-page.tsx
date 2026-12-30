import { useTranslations } from "next-intl";
import { Card } from "@/shared/components/card";
import { EmptyMessage } from "@/shared/components/empty-message";
import { Figure } from "@/shared/components/figure";
import { ListRow } from "@/shared/components/list-row";
import { showDay } from "@/shared/utils/date";
import { showCents } from "@/shared/utils/money";
import type { EntryChoices } from "../../entries/domain/choices";
import { describeEntry, type Entry } from "../../entries/domain/entry";
import { DebtsCard } from "../../splits/components/debts-card";
import type { List } from "../domain/list";
import { AddExpense } from "./add-expense";
import { ListHeader } from "./list-header";

type TripPageProps = {
  list: List & { trip: NonNullable<List["trip"]> };
  entries: Entry[];
  debts: Map<string, number>;
  choices: EntryChoices;
};

/** One trip: what it cost, who owes what in it, and its expenses. */
export function TripPage({ list, entries, debts, choices }: TripPageProps) {
  const t = useTranslations("finance.trips");
  const tEntries = useTranslations("finance.entries");
  const { budgetCents, fullCents, ownCents } = list.trip;
  const left = budgetCents === null ? null : budgetCents - ownCents;

  return (
    <div className="max-w-2xl">
      <ListHeader list={list} />
      <div className="flex flex-col gap-8">
        <Card title={t("cost")} tone="finance">
          <dl className="flex flex-wrap gap-x-8 gap-y-3">
            <Figure name={t("own")} value={showCents(ownCents)} />
            {fullCents !== ownCents && (
              <Figure name={t("full")} value={showCents(fullCents)} />
            )}
            {budgetCents !== null && left !== null && (
              <>
                <Figure name={t("budget")} value={showCents(budgetCents)} />
                <Figure
                  name={t(left < 0 ? "over" : "left")}
                  value={showCents(Math.abs(left))}
                />
              </>
            )}
          </dl>
        </Card>
        <DebtsCard choices={choices} trip={{ id: list.id, debts }} />
        {entries.length > 0 ? (
          <Card title={t("entries")}>
            <ul>
              {entries.map((entry) => {
                const row = describeEntry(entry, tEntries);

                return (
                  <ListRow
                    key={entry.id}
                    {...row}
                    detail={[showDay(entry.day), row.detail]
                      .filter(Boolean)
                      .join(", ")}
                    href={`/finance/entries/${entry.id}`}
                  />
                );
              })}
            </ul>
          </Card>
        ) : (
          <EmptyMessage
            boxed
            title={t("emptyTitle")}
            detail={t("emptyDetail")}
          />
        )}
        {choices.accounts.some(({ isArchived }) => !isArchived) && (
          <div>
            <AddExpense tripId={list.id} choices={choices} />
          </div>
        )}
      </div>
    </div>
  );
}
