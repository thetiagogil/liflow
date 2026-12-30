import { useTranslations } from "next-intl";
import { Button } from "@/shared/components/button";
import { Card } from "@/shared/components/card";
import { EmptyMessage } from "@/shared/components/empty-message";
import { ListRow } from "@/shared/components/list-row";
import { PageHeader } from "@/shared/components/page-header";
import {
  addDays,
  monthEnd,
  showDay,
  showMonth,
  showPeriod,
} from "@/shared/utils/date";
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
  const address = (day: string) => `/calendar?month=${day.slice(0, 7)}`;

  return (
    <div className="max-w-[60rem]">
      <PageHeader
        title={`${showMonth(month)} ${month.slice(0, 4)}`}
        actions={
          <>
            <Button
              look="outline"
              icon="back"
              iconOnly
              href={address(addDays(month, -1))}
            >
              {t("before")}
            </Button>
            <Button
              look="outline"
              icon="forward"
              iconOnly
              href={address(addDays(monthEnd(month), 1))}
            >
              {t("after")}
            </Button>
            {!today.startsWith(month.slice(0, 7)) && (
              <Button look="plain" href="/calendar">
                {t("now")}
              </Button>
            )}
          </>
        }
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
