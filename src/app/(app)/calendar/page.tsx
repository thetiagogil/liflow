import { CalendarPage } from "@/features/calendar/components/calendar-page";
import { readDates } from "@/features/calendar/server/dates";
import { readModules } from "@/features/shell/server/modules";
import { monthEnd, readMonthName, today } from "@/shared/utils/date";

export default async function CalendarRoute({
  searchParams,
}: PageProps<"/calendar">) {
  const day = today();
  const month = readMonthName((await searchParams).month, day);

  return (
    <CalendarPage
      today={day}
      month={month}
      items={await readDates(await readModules(), month, monthEnd(month))}
    />
  );
}
