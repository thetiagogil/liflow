import type { ReactNode } from "react";

const tones = {
  plain: "border-line text-muted",
  finance: "border-finance text-finance",
  body: "border-body text-body",
};

type CardProps = {
  title: string;
  /** Plain, or the colour of a module. */
  tone?: keyof typeof tones;
  children: ReactNode;
};

/** A block of a page: a line on top, a title and its content. */
export function Card({ title, tone = "plain", children }: CardProps) {
  return (
    <section>
      <h2
        className={`border-t-2 pt-3 pb-2 text-sm font-semibold ${tones[tone]}`}
      >
        {title}
      </h2>
      {children}
    </section>
  );
}
