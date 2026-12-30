import { useTranslations } from "next-intl";
import { Card } from "@/shared/components/card";
import { EmptyMessage } from "@/shared/components/empty-message";
import { Figure, Figures } from "@/shared/components/figure";
import { showCents } from "@/shared/utils/money";
import type { EntryChoices } from "../../entries/domain/choices";
import { addUpList, type List } from "../domain/list";
import type { FreeExpense } from "../server/lists";
import { AddItem } from "./item-form";
import { ItemRow } from "./item-row";
import { ListHeader } from "./list-header";

type ListPageProps = {
  list: List;
  choices: EntryChoices;
  expenses: FreeExpense[];
};

/** One list, with what it was meant to cost and what it did cost. */
export function ListPage({ list, choices, expenses }: ListPageProps) {
  const t = useTranslations("finance.lists");
  const { plannedCents, realCents } = addUpList(list.items);

  return (
    <div>
      <ListHeader
        list={list}
        add={<AddItem list={list} people={choices.people} />}
      />
      <div className="grid gap-4">
        <Figures>
          <Figure name={t("planned")} value={showCents(plannedCents)} />
          <Figure name={t("real")} value={showCents(realCents)} />
        </Figures>
        {list.items.length > 0 ? (
          <Card title={t("items")}>
            <ul>
              {list.items.map((item) => (
                <ItemRow key={item.id} {...{ list, item, choices, expenses }} />
              ))}
            </ul>
          </Card>
        ) : (
          <EmptyMessage
            boxed
            title={t("noItemsTitle")}
            detail={t(
              `noItemsDetail.${list.kind === "gifts" ? "gifts" : "general"}`,
            )}
          />
        )}
      </div>
    </div>
  );
}
