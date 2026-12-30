"use client";

import { useTranslations } from "next-intl";
import { useState, type KeyboardEvent, type PointerEvent } from "react";
import { addDays, showDay } from "@/shared/utils/date";
import { showCents } from "@/shared/utils/money";

type DaysChartProps = {
  /** The first day of the month. */
  month: string;
  /** What was spent on each day of the month. */
  days: number[];
  /** How many of the days have already come. */
  until: number;
};

/**
 * A line that goes up with what was spent. The words above say the amount of
 * one day and of all until it: the biggest day at first, then the one under
 * the finger or the mouse, or chosen with the arrow keys.
 */
export function DaysChart({ month, days, until }: DaysChartProps) {
  const t = useTranslations("finance.summary");
  // An expense can be written for a day that is still to come.
  const count = Math.max(until, days.findLastIndex((cents) => cents > 0) + 1);
  const totals = addUp(days.slice(0, count));
  const all = totals.at(-1) ?? 0;
  const [chosen, setChosen] = useState(days.indexOf(Math.max(...days)));
  const last = count - 1;

  const amount = t("dayAmount", {
    day: showDay(addDays(month, chosen)),
    amount: showCents(days[chosen] ?? 0),
  });
  const total = t("untilDay", { amount: showCents(totals[chosen] ?? 0) });

  // In parts of a hundred, from the first day to the last of the month.
  const across = (day: number) => (day / (days.length - 1)) * 100;
  const up = (cents: number) => (all > 0 ? (cents / all) * 100 : 0);
  const line = totals
    .map((cents, day) => `${across(day)},${100 - up(cents)}`)
    .join(" L");

  function choose(day: number) {
    setChosen(Math.min(last, Math.max(0, day)));
  }

  function followPointer(event: PointerEvent<HTMLDivElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    choose(Math.round(((event.clientX - left) / width) * (days.length - 1)));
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
      <p className="flex flex-wrap justify-between gap-x-4">
        <span className="font-medium">{amount}</span>
        <span className="text-muted">{total}</span>
      </p>
      <div
        role="slider"
        tabIndex={0}
        aria-label={t("chooseDay")}
        aria-valuemin={1}
        aria-valuemax={count}
        aria-valuenow={chosen + 1}
        aria-valuetext={`${amount}. ${total}`}
        onKeyDown={followKey}
        onPointerDown={followPointer}
        onPointerMove={followPointer}
        className="relative mt-4 h-44 cursor-pointer touch-pan-y border-b border-edge"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full overflow-visible text-finance"
        >
          <path
            d={`M0,100 L${line} L${across(last)},100 Z`}
            fill="currentColor"
            opacity="0.12"
          />
          <path
            d={`M${line}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <span
          className="absolute inset-y-0 w-px -translate-x-1/2 bg-edge"
          style={{ left: `${across(chosen)}%` }}
        />
        <span
          className="absolute size-3 -translate-x-1/2 translate-y-1/2 rounded-full border-2 border-surface bg-finance"
          style={{
            left: `${across(chosen)}%`,
            bottom: `${up(totals[chosen] ?? 0)}%`,
          }}
        />
      </div>
      <div
        aria-hidden="true"
        className="mt-1 flex justify-between text-xs text-muted"
      >
        <span>1</span>
        <span>{days.length}</span>
      </div>
    </div>
  );
}

/** What each day and all the ones before it add up to. */
function addUp(days: number[]) {
  let sum = 0;

  return days.map((cents) => (sum += cents));
}
