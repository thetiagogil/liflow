import { useTranslations } from "next-intl";
import { Card } from "@/shared/components/card";
import { EmptyMessage } from "@/shared/components/empty-message";
import { ListRow } from "@/shared/components/list-row";
import { PageHeader } from "@/shared/components/page-header";
import { showDay } from "@/shared/utils/date";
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
            {lists.map((list) => {
              const { left, plannedCents, realCents } = addUpList(list.items);

              return (
                <ListRow
                  key={list.id}
                  title={nameList(list, t)}
                  detail={[
                    list.day && showDay(list.day),
                    list.items.length === 0
                      ? t("empty")
                      : t("left", { count: left }),
                  ]
                    .filter(Boolean)
                    .join(", ")}
                  value={
                    plannedCents + realCents > 0
                      ? showCents(left > 0 ? plannedCents : realCents)
                      : undefined
                  }
                  href={`/finance/lists/${list.id}`}
                />
              );
            })}
          </ul>
        </Card>
      ) : (
        <EmptyMessage boxed title={t("emptyTitle")} detail={t("emptyDetail")} />
      )}
    </div>
  );
}
