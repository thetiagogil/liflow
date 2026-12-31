import type { ReactNode } from "react";

const layouts = {
  /** One below the other, also with room for more. */
  one: "",
  /** Two in a line. The last one fills the line when it is alone in it. */
  two: "@3xl:grid-cols-2 @3xl:[&>:last-child:nth-child(odd)]:col-span-2",
  /** Two in a line, or single rows that follow each other on a phone. */
  rows: "@max-3xl:gap-y-0 @3xl:grid-cols-2",
  /** As many in a line as fit. */
  many: "grid-cols-[repeat(auto-fit,minmax(min(100%,16rem),1fr))]",
};

type CardGridProps = { layout?: keyof typeof layouts; children: ReactNode };

/** Cards side by side, as tall as each other. One below the other on a phone. */
export function CardGrid({ layout = "two", children }: CardGridProps) {
  return (
    <div className={`grid gap-x-16 gap-y-8 *:min-w-0 ${layouts[layout]}`}>
      {children}
    </div>
  );
}
