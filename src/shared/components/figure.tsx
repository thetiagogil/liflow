"use client";

import { useState, type ReactNode } from "react";
import { Dialog } from "./dialog";
import { Icon } from "./icon";

/** Numbers side by side, on the coloured top of a page. */
export function Figures({ children }: { children: ReactNode }) {
  return (
    <dl className="flex flex-wrap gap-x-4 gap-y-4 @3xl:gap-x-9">{children}</dl>
  );
}

type FigureProps = {
  name: string;
  value: string;
  /** Something to compare it with. */
  detail?: string;
  /** The same, for longer words: it shows in a window when the number opens. */
  more?: string;
};

/** A number and what it means. Goes inside `Figures`. */
export function Figure({ name, value, detail, more }: FigureProps) {
  const [open, setOpen] = useState(false);
  const number = "text-lg font-semibold whitespace-nowrap";

  return (
    <div className="min-w-0">
      <dt className="text-sm text-canvas">{name}</dt>
      {more ? (
        <dd>
          <button
            type="button"
            onClick={() => setOpen(true)}
            // Taller than its line, for a finger, without moving the others.
            className={`-mb-2.5 flex min-h-11 cursor-pointer items-start gap-1 rounded-sm ${number}`}
          >
            {value}
            <span className="flex h-6 items-center">
              <Icon name="down" />
            </span>
          </button>
          <Dialog
            title={`${name}: ${value}`}
            open={open}
            onOpenChange={setOpen}
          >
            <p className="text-muted">{more}</p>
          </Dialog>
        </dd>
      ) : (
        <dd className={number}>{value}</dd>
      )}
      {detail && <dd className="text-sm text-canvas">{detail}</dd>}
    </div>
  );
}
