import { useTranslations } from "next-intl";
import { ConfirmButton } from "@/shared/components/confirm-button";
import { PageHeader } from "@/shared/components/page-header";
import { showDay, showPeriod } from "@/shared/utils/date";
import { deleteList } from "../actions/lists";
import { nameList, type List } from "../domain/list";
import { ListEditor } from "./list-editor";

/** The name and days of a list, with the buttons that change it. */
export function ListHeader({ list }: { list: List }) {
  const t = useTranslations("finance.lists");
  const { day, trip } = list;

  return (
    <PageHeader
      back={{ label: t("title"), href: "/finance/lists" }}
      title={nameList(list, t)}
      detail={
        day ? (trip ? showPeriod(day, trip.lastDay) : showDay(day)) : undefined
      }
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
  );
}
