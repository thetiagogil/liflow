import type { ReactNode } from "react";

/** Numbers side by side, each in a card: two in a line on a phone. */
export function Figures({ children }: { children: ReactNode }) {
  return (
    <dl className="grid gap-4 @xs:@max-3xl:grid-cols-2 @3xl:auto-cols-fr @3xl:grid-flow-col @xs:@max-3xl:[&>:last-child:nth-child(odd)]:col-span-2">
      {children}
    </dl>
  );
}

type FigureProps = {
  name: string;
  value: string;
  /** Something to compare it with. */
  detail?: string;
};

/** A number and what it means. Goes inside `Figures`. */
export function Figure({ name, value, detail }: FigureProps) {
  return (
    <div className="min-w-0 rounded-lg bg-card p-4 md:p-5">
      <dt className="text-sm font-semibold text-muted">{name}</dt>
      <dd className="mt-1 text-lg font-semibold whitespace-nowrap @3xl:text-xl">
        {value}
      </dd>
      {detail && <dd className="mt-1 text-sm text-muted">{detail}</dd>}
    </div>
  );
}
