import { useTranslations } from "next-intl";
import { Card } from "@/shared/components/card";
import { EmptyMessage } from "@/shared/components/empty-message";
import { ListRow } from "@/shared/components/list-row";
import { PageHeader } from "@/shared/components/page-header";
import { showDay, showPeriod } from "@/shared/utils/date";
import { showCents } from "@/shared/utils/money";
import { addUpList, nameList, type List } from "../domain/list";
import { ListEditor } from "./list-editor";

/** Listas: what do I want to buy? */
export function ListsPage({ lists }: { lists: List[] }) {
  const t = useTranslations("finance.lists");

  return (
    <div className="max-w-2xl">
      <PageHeader title={t("title")} actions={<ListEditor />} />
      {lists.length > 0 ? (
        <Card title={t("all")} tone="finance">
          <ul>
            {lists.map((list) => (
              <ListRow
                key={list.id}
                title={nameList(list, t)}
                {...describe(list, t)}
                href={`/finance/lists/${list.id}`}
              />
            ))}
          </ul>
        </Card>
      ) : (
        <EmptyMessage boxed title={t("emptyTitle")} detail={t("emptyDetail")} />
      )}
    </div>
  );
}

function describe(
  { day, items, trip }: List,
  t: ReturnType<typeof useTranslations<"finance.lists">>,
) {
  if (day && trip) {
    return {
      detail: showPeriod(day, trip.lastDay),
      value: showCents(trip.ownCents),
    };
  }

  const { left, plannedCents, realCents } = addUpList(items);
  const count = items.length === 0 ? t("empty") : t("left", { count: left });

  return {
    detail: day ? `${showDay(day)}, ${count}` : count,
    value:
      plannedCents + realCents > 0
        ? showCents(left > 0 ? plannedCents : realCents)
        : undefined,
  };
}
