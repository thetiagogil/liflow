import Link from "next/link";
import type { ReactNode } from "react";
import type { ModuleColour } from "../module";
import { Icon } from "./icon";

type CardProps = {
  title: string;
  /** Plain, or the colour of a module. */
  tone?: "plain" | ModuleColour;
  /** What stands across from the title, such as a total. */
  value?: string;
  /** Makes the title open a page, with an arrow. */
  href?: string;
  children: ReactNode;
};

/** A block of a page: a line on top, a title and its content. */
export function Card({
  title,
  tone = "plain",
  value,
  href,
  children,
}: CardProps) {
  const isPlain = tone === "plain";

  return (
    <section>
      <h2
        data-module={isPlain ? undefined : tone}
        className={`border-t-2 text-sm font-semibold ${isPlain ? "border-line text-muted" : "border-module text-module"} ${href ? "" : "pt-3 pb-2"}`}
      >
        {href ? (
          <Link
            href={href}
            className="flex min-h-11 items-center justify-between gap-3 underline-offset-4 hover:underline"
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
