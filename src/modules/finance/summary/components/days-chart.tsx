"use client";

import { useTranslations } from "next-intl";
import { useState, type KeyboardEvent, type PointerEvent } from "react";
import { addDays, showDay } from "@/shared/utils/date";
import { showCents } from "@/shared/utils/money";

type DaysChartProps = {
  /** The first day of the month. */
  month: string;
  /** What was spent on each day. */
  days: number[];
};

/**
 * One bar per day. The line above says the amount of one of them: the biggest
 * at first, then the one under the finger or the mouse, or chosen with the
 * arrow keys.
 */
export function DaysChart({ month, days }: DaysChartProps) {
  const t = useTranslations("finance.summary");
  const biggest = Math.max(...days);
  const [chosen, setChosen] = useState(days.indexOf(biggest));
  const last = days.length - 1;
  const text = t("dayAmount", {
    day: showDay(addDays(month, chosen)),
    amount: showCents(days[chosen] ?? 0),
  });

  function choose(day: number) {
    setChosen(Math.min(last, Math.max(0, day)));
  }

  function followPointer(event: PointerEvent<HTMLDivElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    choose(Math.floor(((event.clientX - left) / width) * days.length));
  }

  function followKey(event: KeyboardEvent) {
    const day = {
      ArrowLeft: chosen - 1,
      ArrowDown: chosen - 1,
      ArrowRight: chosen + 1,
      ArrowUp: chosen + 1,
      Home: 0,
      End: last,
    }[event.key];
    if (day === undefined) return;

    event.preventDefault();
    choose(day);
  }

  return (
    <div>
      <p className="font-medium">{text}</p>
      <div
        role="slider"
        tabIndex={0}
        aria-label={t("chooseDay")}
        aria-valuemin={1}
        aria-valuemax={days.length}
        aria-valuenow={chosen + 1}
        aria-valuetext={text}
        onKeyDown={followKey}
        onPointerDown={followPointer}
        onPointerMove={followPointer}
        className="mt-3 flex h-36 cursor-pointer touch-pan-y items-end border-b border-edge"
      >
        {days.map((cents, day) => (
          <span key={day} className="flex h-full flex-1 items-end px-px">
            {cents > 0 && (
              <span
                className={`block min-h-1 w-full rounded-t-md ${day === chosen ? "bg-ink" : "bg-finance"}`}
                style={{ height: `${(cents / biggest) * 100}%` }}
              />
            )}
          </span>
        ))}
      </div>
      <div
        aria-hidden="true"
        className="mt-1 flex justify-between text-xs text-muted"
      >
        <span>1</span>
        <span>{Math.ceil(days.length / 2)}</span>
        <span>{days.length}</span>
      </div>
    </div>
  );
}
