import { useTranslations } from "next-intl";
import { Card } from "@/shared/components/card";
import { ConfirmButton } from "@/shared/components/confirm-button";
import { EmptyMessage } from "@/shared/components/empty-message";
import { Figure } from "@/shared/components/figure";
import { PageHeader } from "@/shared/components/page-header";
import { showDay } from "@/shared/utils/date";
import { showCents } from "@/shared/utils/money";
import type { EntryChoices } from "../../entries/domain/choices";
import { deleteList } from "../actions/lists";
import { addUpList, nameList, type List } from "../domain/list";
import type { FreeExpense } from "../server/lists";
import { AddItem } from "./item-form";
import { ItemRow } from "./item-row";
import { ListEditor } from "./list-editor";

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
    <div className="max-w-2xl">
      <PageHeader
        back={{ label: t("title"), href: "/finance/lists" }}
        title={nameList(list, t)}
        detail={list.day ? showDay(list.day) : undefined}
        actions={
          <>
            <ListEditor list={list} />
            <ConfirmButton
              title={t("deleteTitle")}
              detail={t("deleteDetail")}
              onConfirm={deleteList.bind(null, list.id)}
            >
              {t("delete")}
            </ConfirmButton>
          </>
        }
      />
      <div className="flex flex-col gap-8">
        <Card title={t("cost")} tone="finance">
          <dl className="flex flex-wrap gap-x-8 gap-y-3">
            <Figure name={t("planned")} value={showCents(plannedCents)} />
            <Figure name={t("real")} value={showCents(realCents)} />
          </dl>
        </Card>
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
            detail={t(`noItemsDetail.${list.kind}`)}
          />
        )}
        <div>
          <AddItem list={list} people={choices.people} />
        </div>
      </div>
    </div>
  );
}
