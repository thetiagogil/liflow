import { useTranslations } from "next-intl";
import { Card } from "@/shared/components/card";
import { EmptyMessage } from "@/shared/components/empty-message";
import { ListRow } from "@/shared/components/list-row";
import { MonthButtons } from "@/shared/components/month-buttons";
import { PageHeader } from "@/shared/components/page-header";
import { showDay, showMonth, showPeriod } from "@/shared/utils/date";
import { groupByDay, type CalendarItem } from "../domain/month";
import { MonthTable } from "./month-table";

type CalendarPageProps = {
  /** Such as "2026-12-30". */
  today: string;
  /** The first day of the month. */
  month: string;
  items: CalendarItem[];
};

/** Calendário: what about the other days? */
export function CalendarPage({ today, month, items }: CalendarPageProps) {
  const t = useTranslations("calendar");

  return (
    <div className="max-w-[60rem]">
      <PageHeader
        title={`${showMonth(month)} ${month.slice(0, 4)}`}
        actions={<MonthButtons page="/calendar" {...{ month, today }} />}
      />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,24rem),1fr))] items-start gap-x-12 gap-y-8">
        <MonthTable {...{ today, month, items }} />
        <div className="flex min-w-0 flex-col gap-8">
          {items.length === 0 && (
            <EmptyMessage
              boxed
              title={t("emptyTitle")}
              detail={t("emptyDetail")}
            />
          )}
          {groupByDay(items, month).map((group) => (
            <div
              key={group.day}
              id={`d${group.day}`}
              tabIndex={-1}
              className="scroll-mt-5"
            >
              <Card title={showDay(group.day)}>
                <ul>
                  {group.items.map((item, index) => (
                    <ListRow
                      key={index}
                      title={item.title}
                      detail={[
                        item.detail,
                        item.lastDay && showPeriod(item.day, item.lastDay),
                      ]
                        .filter(Boolean)
                        .join(", ")}
                      value={item.value}
                      href={item.href}
                    />
                  ))}
                </ul>
              </Card>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
