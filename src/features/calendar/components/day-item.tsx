import Link from "next/link";
import type { CalendarItem } from "../domain/month";

/** Something inside a day of a wide calendar. Opens its page. */
export function DayItem({ title, value, href, module }: CalendarItem) {
  return (
    <Link
      href={href}
      data-module={module ?? undefined}
      className="flex min-h-11 w-full flex-col justify-center rounded-md bg-module/12 px-2 py-1 text-center text-sm font-medium text-module transition-colors hover:bg-module/20"
    >
      <span className="wrap-anywhere hyphens-auto">{title}</span>
      {value && <span className="text-xs">{value}</span>}
    </Link>
  );
}
