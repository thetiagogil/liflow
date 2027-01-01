import type { ReactNode } from "react";

// A percentage too, so that there are never more than two in a line.
const widths = {
  normal: "grid-cols-[repeat(auto-fit,minmax(max(min(100%,12rem),40%),1fr))]",
  short: "grid-cols-[repeat(auto-fit,minmax(max(min(100%,10.25rem),40%),1fr))]",
};

type FieldsProps = {
  /** For a day, an hour or a number, which also fit side by side on a phone. */
  short?: boolean;
  children: ReactNode;
};

/** Fields in pairs where there is room for their values, or one below the other. */
export function Fields({ short = false, children }: FieldsProps) {
  return (
    <div
      className={`grid gap-x-3 gap-y-5 *:last:odd:col-span-full ${widths[short ? "short" : "normal"]}`}
    >
      {children}
    </div>
  );
}
