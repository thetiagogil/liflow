import Link from "next/link";
import type { ReactNode } from "react";
import type { ModuleColour } from "../module";
import { Icon } from "./icon";

type CardProps = {
  title: string;
  /** Plain, or the colour of a module. */
  tone?: "plain" | ModuleColour;
  /** Fills the whole card with that colour. */
  filled?: boolean;
  /** What stands across from the title, such as a total. */
  value?: string;
  /** Makes the title open a page, with an arrow. */
  href?: string;
  /** Makes the whole card open that page. For one with no other buttons. */
  opensWhole?: boolean;
  /** Its content takes all the height the card has. */
  fills?: boolean;
  children: ReactNode;
};

/** A block of a page: a title and its content, on a soft background. */
export function Card({
  title,
  tone = "plain",
  filled = false,
  value,
  href,
  opensWhole = false,
  fills = false,
  children,
}: CardProps) {
  const isPlain = tone === "plain";
  const colour = filled ? "" : isPlain ? "text-muted" : "text-module";

  return (
    <section
      // The last row of a list has room of its own below it.
      data-module={isPlain ? undefined : tone}
      className={`relative min-w-0 rounded-lg p-4 md:p-5 [&>ul:last-child]:-mb-2 ${filled ? "bg-module text-surface" : "bg-card"} ${opensWhole ? "transition-shadow hover:shadow-md" : ""} ${fills ? "flex flex-col *:last:grow" : ""}`}
    >
      <h2 className={`mb-2 text-sm font-semibold ${colour}`}>
        {href ? (
          <Link
            href={href}
            // Taller than its line, for a finger, without moving what is below.
            className={`-mt-4 -mb-2 flex min-h-11 items-center justify-between gap-3 pt-2 underline-offset-4 hover:underline ${opensWhole ? "after:absolute after:inset-0 after:rounded-lg" : ""}`}
          >
            {title}
            <Icon name="forward" />
          </Link>
        ) : (
          <span className="flex flex-wrap justify-between gap-x-4">
            <span>{title}</span>
            {value && <span className="whitespace-nowrap">{value}</span>}
          </span>
        )}
      </h2>
      {children}
    </section>
  );
}
