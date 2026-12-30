import { useTranslations } from "next-intl";
import { Card } from "@/shared/components/card";
import { CardGrid } from "@/shared/components/card-grid";
import { EmptyMessage } from "@/shared/components/empty-message";
import { ListRow } from "@/shared/components/list-row";
import { PageHeader } from "@/shared/components/page-header";
import { showDay, showPeriod } from "@/shared/utils/date";
import { showCents } from "@/shared/utils/money";
import { addUpList, nameList, type List } from "../domain/list";
import { ListEditor } from "./list-editor";

/** The rest of a list is on its own page. */
const shownItems = 5;

/** Listas: what do I want to buy? */
export function ListsPage({ lists }: { lists: List[] }) {
  const t = useTranslations("finance.lists");

  return (
    <div>
      <PageHeader title={t("title")} actions={<ListEditor />} />
      {lists.length > 0 ? (
        <CardGrid layout="many">
          {lists.map((list) => (
            <ListCard key={list.id} list={list} />
          ))}
        </CardGrid>
      ) : (
        <EmptyMessage boxed title={t("emptyTitle")} detail={t("emptyDetail")} />
      )}
    </div>
  );
}

/** What is in a list, and what it costs. The whole card opens it. */
function ListCard({ list }: { list: List }) {
  const t = useTranslations("finance.lists");
  const { items } = list;
  const { detail, cents } = describe(list, t);

  return (
    <Card
      title={nameList(list, t)}
      tone="finance"
      href={`/finance/lists/${list.id}`}
      opensWhole
    >
      <p className="text-xl font-semibold wrap-anywhere">{showCents(cents)}</p>
      <p className="text-sm text-muted">{detail}</p>
      {items.length > 0 && (
        <ul className="mt-3">
          {items.slice(0, shownItems).map((item) => {
            const cost = item.realCents ?? item.plannedCents;

            return (
              <ListRow
                key={item.id}
                mark={item.isDone ? "done" : "todo"}
                title={item.name}
                detail={item.personName ?? undefined}
                value={cost === null ? undefined : showCents(cost)}
              />
            );
          })}
        </ul>
      )}
      {items.length > shownItems && (
        <p className="text-sm text-muted">
          {t("others", { count: items.length - shownItems })}
        </p>
      )}
    </Card>
  );
}

function describe(
  { day, items, trip }: List,
  t: ReturnType<typeof useTranslations<"finance.lists">>,
) {
  if (day && trip) {
    return { detail: showPeriod(day, trip.lastDay), cents: trip.ownCents };
  }

  const { left, plannedCents, realCents } = addUpList(items);
  const count = items.length === 0 ? t("empty") : t("left", { count: left });

  return {
    detail: day ? `${showDay(day)}, ${count}` : count,
    cents: left > 0 ? plannedCents : realCents,
  };
}
