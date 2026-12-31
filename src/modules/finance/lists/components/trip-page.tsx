import { useTranslations } from "next-intl";
import { Card } from "@/shared/components/card";
import { EmptyMessage } from "@/shared/components/empty-message";
import { Figure, Figures } from "@/shared/components/figure";
import { showDay } from "@/shared/utils/date";
import { showCents } from "@/shared/utils/money";
import type { EntryChoices } from "../../entries/domain/choices";
import { EntryRow } from "../../entries/components/entry-row";
import type { Entry } from "../../entries/domain/entry";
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
  const { budgetCents, fullCents, ownCents } = list.trip;
  const left = budgetCents === null ? null : budgetCents - ownCents;

  return (
    <div>
      <ListHeader
        list={list}
        add={
          choices.accounts.some(({ isArchived }) => !isArchived) && (
            <AddExpense tripId={list.id} choices={choices} />
          )
        }
        answer={{ name: t("own"), value: showCents(ownCents) }}
      >
        {(fullCents !== ownCents || budgetCents !== null) && (
          <Figures>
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
          </Figures>
        )}
      </ListHeader>
      <div className="grid items-start gap-x-16 gap-y-8 @3xl:auto-cols-fr @3xl:grid-flow-col">
        <DebtsCard choices={choices} trip={{ id: list.id, debts }} />
        {entries.length > 0 ? (
          <Card title={t("entries")}>
            <ul>
              {entries.map((entry) => (
                <EntryRow
                  key={entry.id}
                  entry={entry}
                  day={showDay(entry.day)}
                  href={`/finance/entries/${entry.id}`}
                />
              ))}
            </ul>
          </Card>
        ) : (
          <EmptyMessage
            boxed
            title={t("emptyTitle")}
            detail={t("emptyDetail")}
          />
        )}
      </div>
    </div>
  );
}
