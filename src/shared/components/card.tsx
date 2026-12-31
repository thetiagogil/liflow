import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./icon";

type CardProps = {
  title: string;
  /** On a phone, the title is only for screen readers: the page says it. */
  quiet?: boolean;
  /** What stands across from the title, such as a total. */
  value?: string;
  /** Makes the title open a page, with an arrow. */
  href?: string;
  /** Makes the whole block open that page. For one with no other buttons. */
  opensWhole?: boolean;
  /** Buttons for the whole block: at the end of it, or below on a phone. */
  actions?: ReactNode;
  children: ReactNode;
};

/** A block of a page: a title and its content, on the white of the page. */
export function Card({
  title,
  quiet = false,
  value,
  href,
  opensWhole = false,
  actions,
  children,
}: CardProps) {
  const content = (
    <>
      <h2
        className={`-mt-2 flex flex-wrap items-baseline justify-between gap-x-4 ${quiet ? "@max-3xl:sr-only" : ""}`}
      >
        {href ? (
          <Link
            href={href}
            className={`flex min-h-11 min-w-11 items-center gap-1 text-lg font-semibold underline-offset-4 hover:underline ${opensWhole ? "after:absolute after:inset-0 after:rounded-md" : ""}`}
          >
            {title}
            <Icon name="forward" />
          </Link>
        ) : (
          // As tall as a title that opens a page, so blocks side by side are level.
          <span className="flex min-h-11 items-center text-lg font-semibold">
            {title}
          </span>
        )}
        {value && <span className="whitespace-nowrap text-muted">{value}</span>}
      </h2>
      {children}
    </>
  );

  return actions ? (
    <section className="relative flex min-w-0 flex-col gap-x-8 gap-y-3 @3xl:flex-row @3xl:items-center @3xl:justify-between">
      <div className="min-w-0">{content}</div>
      <div className="flex shrink-0 flex-wrap gap-3">{actions}</div>
    </section>
  ) : (
    <section className="relative min-w-0">{content}</section>
  );
}
