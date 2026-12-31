"use client";

import { useState, type KeyboardEvent, type PointerEvent } from "react";
import { drawLine } from "../utils/line";

type LineChartProps = {
  /** What a screen reader calls it, such as "Dia do mês". */
  label: string;
  /** In order. Both places go from 0 to 100, from the left and the bottom. */
  points: { across: number; up: number; name: string; detail: string }[];
};

/**
 * A white line for the coloured top of a page, ending in a dot. The words of a
 * point show above it when someone chooses one, with a finger, the mouse or the
 * arrow keys.
 */
export function LineChart({ label, points }: LineChartProps) {
  const last = points.length - 1;
  const [chosen, setChosen] = useState<number>();
  const place = Math.min(chosen ?? last, last);
  const point = points[place]!;

  function followPointer(event: PointerEvent<HTMLDivElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const across = ((event.clientX - left) / width) * 100;
    const distances = points.map((one) => Math.abs(one.across - across));
    setChosen(distances.indexOf(Math.min(...distances)));
  }

  function followKey(event: KeyboardEvent) {
    const next = {
      ArrowLeft: place - 1,
      ArrowDown: place - 1,
      ArrowRight: place + 1,
      ArrowUp: place + 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;

    event.preventDefault();
    setChosen(Math.min(last, Math.max(0, next)));
  }

  return (
    <div>
      {/* Its room is there from the start, so nothing moves. */}
      <p className="flex min-h-5 flex-wrap justify-between gap-x-4 text-sm">
        {chosen !== undefined && (
          <>
            <span className="font-medium">{point.name}</span>
            <span className="text-canvas">{point.detail}</span>
          </>
        )}
      </p>
      <div
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={1}
        aria-valuemax={points.length}
        aria-valuenow={place + 1}
        aria-valuetext={`${point.name}. ${point.detail}`}
        onKeyDown={followKey}
        onPointerDown={followPointer}
        onPointerMove={followPointer}
        className="relative mt-3 h-24 cursor-pointer touch-pan-y rounded-sm @3xl:h-36"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full overflow-visible"
        >
          <path
            d={drawLine(points.map(({ across, up }) => [across, 100 - up]))}
            fill="none"
            stroke="currentColor"
            strokeWidth="5"
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <span
          className="absolute size-5 -translate-x-1/2 translate-y-1/2 rounded-full border-4 border-surface bg-sun"
          style={{ left: `${point.across}%`, bottom: `${point.up}%` }}
        />
      </div>
    </div>
  );
}
