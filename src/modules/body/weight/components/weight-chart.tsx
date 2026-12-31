"use client";

import { useTranslations } from "next-intl";
import { useState, type KeyboardEvent, type PointerEvent } from "react";
import { daysBetween, showShortDay } from "@/shared/utils/date";
import { showKilos, showKilosChange, type Weight } from "../domain/weight";

/** Room above and below the line, in grams, so it never touches an edge. */
const room = 500;

type WeightChartProps = {
  /** At least two, the oldest first. */
  weights: Weight[];
};

/**
 * The weight of every day that has one. The words above say the last one at
 * first, then the one under the finger or the mouse, or chosen with the arrows.
 */
export function WeightChart({ weights }: WeightChartProps) {
  const t = useTranslations("body.weight");
  const last = weights.length - 1;
  const [chosen, setChosen] = useState(last);

  const first = weights[0]!;
  const one = weights[chosen] ?? weights[last]!;
  const all = weights.map(({ grams }) => grams);
  const lowest = Math.min(...all) - room;
  const height = Math.max(...all) + room - lowest;
  const days = daysBetween(first.day, weights[last]!.day);

  // In parts of a hundred. A day without a weight still takes its place.
  const across = ({ day }: Weight) =>
    (daysBetween(first.day, day) / days) * 100;
  const up = ({ grams }: Weight) => ((grams - lowest) / height) * 100;
  const line = weights
    .map((weight) => `${across(weight)},${100 - up(weight)}`)
    .join(" L");

  const amount = t("dayWeight", {
    day: showShortDay(one.day),
    weight: showKilos(one.grams),
  });
  const change = t("sinceStart", {
    change: showKilosChange(one.grams - first.grams),
  });

  function followPointer(event: PointerEvent<HTMLDivElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const place = ((event.clientX - left) / width) * 100;
    const distances = weights.map((weight) => Math.abs(across(weight) - place));
    setChosen(distances.indexOf(Math.min(...distances)));
  }

  function followKey(event: KeyboardEvent) {
    const next = {
      ArrowLeft: chosen - 1,
      ArrowDown: chosen - 1,
      ArrowRight: chosen + 1,
      ArrowUp: chosen + 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;

    event.preventDefault();
    setChosen(Math.min(last, Math.max(0, next)));
  }

  return (
    <div>
      <p className="flex flex-wrap justify-between gap-x-4">
        <span className="font-medium">{amount}</span>
        <span className="text-muted">{change}</span>
      </p>
      <div
        role="slider"
        tabIndex={0}
        aria-label={t("chooseDay")}
        aria-valuemin={1}
        aria-valuemax={weights.length}
        aria-valuenow={chosen + 1}
        aria-valuetext={`${amount}. ${change}`}
        onKeyDown={followKey}
        onPointerDown={followPointer}
        onPointerMove={followPointer}
        className="relative mt-4 h-44 cursor-pointer touch-pan-y border-b border-edge"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full overflow-visible text-body"
        >
          <path
            d={`M0,100 L${line} L100,100 Z`}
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
          style={{ left: `${across(one)}%` }}
        />
        <span
          className="absolute size-3 -translate-x-1/2 translate-y-1/2 rounded-full border-2 border-surface bg-body"
          style={{ left: `${across(one)}%`, bottom: `${up(one)}%` }}
        />
      </div>
      <div
        aria-hidden="true"
        className="mt-1 flex justify-between text-xs text-muted"
      >
        <span>{showShortDay(first.day)}</span>
        <span>{showShortDay(weights[last]!.day)}</span>
      </div>
    </div>
  );
}
