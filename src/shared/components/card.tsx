import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./icon";

type CardProps = {
  title: string;
  /**
   * The title is only for screen readers, because the page says it: always, or
   * only on a phone.
   */
  quiet?: "always" | "phone";
  /** What stands across from the title, such as a total. */
  value?: string;
  /**
   * For one thing with its own amount, such as an account: a picture, such as a
   * `Tile`, and what it is. The value then stands out.
   */
  about?: { picture: ReactNode; detail: string };
  /** Makes the title open a page, with an arrow. */
  href?: string;
  /** Makes the whole block open that page. For one with no other buttons. */
  opensWhole?: boolean;
  /** Buttons for the whole block, at the end of it. */
  actions?: ReactNode;
  /** What is inside is a few `CardPart`, which go from side to side. */
  hasParts?: boolean;
  /** A phone shows only the title. The rest is on the page it opens. */
  isShortOnPhone?: boolean;
  children: ReactNode;
};

/** A white block of a page: a coloured title and its content. */
export function Card({
  title,
  quiet,
  value,
  about,
  href,
  opensWhole = false,
  actions,
  hasParts = false,
  isShortOnPhone = false,
  children,
}: CardProps) {
  const quietLooks = { always: "sr-only", phone: "@max-3xl:sr-only" };

  return (
    <Block>
      <h2
        className={`flex min-h-12 flex-wrap items-center justify-between gap-x-4 bg-canvas px-5 ${about ? "py-3" : ""} ${quiet ? quietLooks[quiet] : ""}`}
      >
        {about ? (
          <span className="flex min-w-0 flex-1 basis-44 items-center gap-4">
            {/* On white, its colours stay as they are in a list. */}
            <span className="shrink-0 rounded-full bg-surface">
              {about.picture}
            </span>
            <span className="min-w-0">
              <TitleText {...{ title, href, opensWhole }} isShort />
              <span className="block text-sm text-muted">{about.detail}</span>
            </span>
          </span>
        ) : (
          <TitleText {...{ title, href, opensWhole }} />
        )}
        {value && (
          <span
            className={`ml-auto whitespace-nowrap ${about ? "font-medium" : "text-muted"}`}
          >
            {value}
          </span>
        )}
      </h2>
      {hasParts ? (
        children
      ) : actions ? (
        // With large text, the buttons go to a line of their own.
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4">
          <div className="min-w-0 flex-1 basis-36">{children}</div>
          <div className="ml-auto flex max-w-full shrink-0 flex-wrap gap-3">
            {actions}
          </div>
        </div>
      ) : (
        // A row of a list already has its own space above and below it.
        <div
          className={`px-5 py-4 has-[>ul:first-child]:pt-1 has-[>ul:last-child]:pb-1 ${isShortOnPhone ? "@max-3xl:hidden" : ""}`}
        >
          {children}
        </div>
      )}
    </Block>
  );
}

type CardPartProps = Pick<
  CardProps,
  "title" | "value" | "href" | "opensWhole" | "children"
>;

/** A group of rows in a long table, such as a day: a coloured row and its content. */
export function CardPart({
  title,
  value,
  href,
  opensWhole = false,
  children,
}: CardPartProps) {
  return (
    <section className="relative">
      <h3 className="flex min-h-11 flex-wrap items-center justify-between gap-x-4 bg-canvas px-5">
        <TitleText {...{ title, href, opensWhole }} />
        {value && (
          <span className="text-sm whitespace-nowrap text-muted">{value}</span>
        )}
      </h3>
      <div className="px-5 py-4 has-[>ul:first-child]:pt-1 has-[>ul:last-child]:pb-1">
        {children}
      </div>
    </section>
  );
}

/** The white of a card alone, for what has no title, such as a table. */
export function Block({ children }: { children: ReactNode }) {
  return (
    <section className="relative min-w-0 overflow-hidden rounded-lg border border-line bg-surface">
      {children}
    </section>
  );
}

function TitleText({
  title,
  href,
  opensWhole,
  isShort = false,
}: Pick<CardProps, "title" | "href" | "opensWhole"> & {
  /** Another line is below it, and the whole card is there for the finger. */
  isShort?: boolean;
}) {
  if (!href) return <span className="font-semibold text-accent">{title}</span>;

  return (
    <Link
      href={href}
      className={`flex items-center gap-1 font-semibold text-accent underline-offset-4 hover:underline ${isShort ? "" : "min-h-11 min-w-11"} ${opensWhole ? "after:absolute after:inset-0" : ""}`}
    >
      {title}
      {/* A phone needs its room for the amount. */}
      <span className={isShort ? "@max-3xl:hidden" : ""}>
        <Icon name="forward" />
      </span>
    </Link>
  );
}
