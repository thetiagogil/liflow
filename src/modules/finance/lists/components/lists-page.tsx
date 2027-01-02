import { useTranslations } from "next-intl";
import { Card } from "@/shared/components/card";
import { CardGrid } from "@/shared/components/card-grid";
import { EmptyMessage } from "@/shared/components/empty-message";
import { ListRow } from "@/shared/components/list-row";
import { PageHeader } from "@/shared/components/page-header";
import { Tile } from "@/shared/components/tile";
import { showBriefDay, showPeriod } from "@/shared/utils/date";
import { showCents } from "@/shared/utils/money";
import {
  addUpList,
  isListDone,
  listLooks,
  nameList,
  type List,
} from "../domain/list";
import { ListEditor } from "./list-editor";

type ListsPageProps = {
  /** Such as "2026-12-30". */
  today: string;
  lists: List[];
};

/** Listas: what do I want to buy? */
export function ListsPage({ today, lists }: ListsPageProps) {
  const t = useTranslations("finance.lists");
  const isDone = (list: List) => isListDone(list, today);
  const groups = [
    { title: t("open"), lists: lists.filter((list) => !isDone(list)) },
    { title: t("done"), lists: lists.filter(isDone) },
  ].filter((group) => group.lists.length > 0);

  return (
    <div>
      <PageHeader narrow title={t("title")} actions={<ListEditor />} />
      {groups.length > 0 ? (
        <CardGrid layout="one">
          {groups.map((group) => (
            <Card key={group.title} title={group.title}>
              <ul>
                {group.lists.map((list) => (
                  <ListRow
                    key={list.id}
                    picture={<Tile {...listLooks[list.kind]} />}
                    title={nameList(list, t)}
                    href={`/finance/lists/${list.id}`}
                    {...describe(list, t)}
                  />
                ))}
              </ul>
            </Card>
          ))}
        </CardGrid>
      ) : (
        <EmptyMessage boxed title={t("emptyTitle")} detail={t("emptyDetail")} />
      )}
    </div>
  );
}

/** When it is or what is left, and what it costs. What is in it is on its page. */
function describe(
  { day, items, trip }: List,
  t: ReturnType<typeof useTranslations<"finance.lists">>,
) {
  if (day && trip) {
    return {
      detail: showPeriod(day, trip.lastDay),
      value:
        trip.ownCents > 0
          ? t("spent", { amount: showCents(trip.ownCents) })
          : undefined,
    };
  }

  const { left, plannedCents, realCents } = addUpList(items);
  const count = items.length === 0 ? t("empty") : t("left", { count: left });
  const cents = left > 0 ? plannedCents : realCents;
  const amount = showCents(cents);

  return {
    detail: day ? `${showBriefDay(day)}, ${count}` : count,
    // Without an amount, there is nothing to say about it.
    value:
      cents > 0 ? t(left > 0 ? "wasPlanned" : "spent", { amount }) : undefined,
  };
}
