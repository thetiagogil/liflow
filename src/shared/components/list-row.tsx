import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./icon";

type ListRowProps = {
  title: string;
  detail?: string;
  /** The detail says that something is wrong, such as a limit that was passed. */
  isWrong?: boolean;
  /** What stands at the end, such as an amount. */
  value?: string;
  /** The value is something good, such as money that came in. */
  isGood?: boolean;
  /** A line that fills up, from 0 to 1. */
  progress?: number;
  /** Makes the row open a page. */
  href?: string;
  /** Makes the row open a window. */
  onOpen?: () => void;
  /** Opens the page without going back to the top. */
  keepsPlace?: boolean;
  /** This row is the one that is open beside the list. */
  isOpen?: boolean;
  /** Shows a circle first: this is still to do, or it is done. */
  mark?: "todo" | "done";
  /** A picture first in the row, such as a `Tile`. */
  picture?: ReactNode;
  /** The detail in columns, for when the list is wide. */
  columns?: string[];
  /** A box to tick, first in the row. */
  before?: ReactNode;
  /** A button at the end. It works beside a row that opens something. */
  action?: ReactNode;
  /** What goes below the line, as wide as it, such as the days of a week. */
  below?: ReactNode;
  /**
   * A few small things in a line, such as the days of a week to tick. Beside
   * the title when the list is wide, and below the line when it is not.
   */
  marks?: ReactNode;
};

/** The same columns in every row, so that they are in line. */
const tableLook =
  "@2xl:grid @2xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1.3fr)_8rem]";

/**
 * The names of the columns, above rows that have a picture and columns. Only
 * for the eyes: a screen reader hears each row as one sentence.
 */
export function ColumnNames({ names }: { names: string[] }) {
  return (
    <div
      aria-hidden="true"
      className={`hidden min-h-11 items-center gap-x-3 px-5 pl-19 text-sm font-medium text-muted ${tableLook}`}
    >
      {names.map((name) => (
        <span key={name} className="first:-ml-14 last:text-right">
          {name}
        </span>
      ))}
    </div>
  );
}

/** One line of a list. Goes inside a `ul` or an `ol`. */
export function ListRow({
  title,
  detail,
  isWrong = false,
  value,
  isGood = false,
  progress,
  href,
  onOpen,
  keepsPlace = false,
  isOpen = false,
  mark,
  picture,
  columns,
  before,
  action,
  below,
  marks,
}: ListRowProps) {
  // With little room, or large text, the end goes to a line of its own.
  const content = (
    <>
      {mark && (
        <span
          className={`flex size-5 shrink-0 items-center justify-center rounded-full ${mark === "todo" ? "border-2 border-edge" : "text-green"}`}
        >
          {mark === "done" && <Icon name="check" />}
        </span>
      )}
      {picture}
      <span
        className={`flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1 ${columns ? tableLook : ""}`}
      >
        <span className="flex min-w-0 grow basis-28 flex-col">
          <span className="wrap-break-word">{title}</span>
          {detail && (
            <span
              className={`text-sm ${isWrong ? "text-danger" : "text-muted"} ${columns ? "@2xl:hidden" : ""}`}
            >
              {detail}
            </span>
          )}
          {/* The words beside it say the same. */}
          {progress !== undefined && (
            <span
              aria-hidden="true"
              className="mt-2 h-2 overflow-hidden rounded-full bg-canvas"
            >
              <span
                className="block h-full rounded-full bg-accent"
                style={{ width: `${Math.min(progress, 1) * 100}%` }}
              />
            </span>
          )}
        </span>
        {columns?.map((text, index) => (
          <span
            key={index}
            className="hidden min-w-0 text-sm wrap-break-word text-muted @2xl:block"
          >
            {text}
          </span>
        ))}
        {value && (
          <span
            className={[
              "ml-auto text-right font-medium whitespace-nowrap",
              isGood ? "text-green" : "text-ink",
            ].join(" ")}
          >
            {value}
          </span>
        )}
      </span>
    </>
  );
  const layout = `flex min-h-15 min-w-0 flex-1 items-center gap-x-4 gap-y-2 py-2 ${action ? "basis-36" : ""}`;
  const opens = `${layout} rounded-md text-left transition-colors hover:text-accent`;

  return (
    <li
      className={`flex items-center gap-x-3 border-line not-first:border-t ${action || below || marks ? "flex-wrap" : ""}`}
    >
      {before}
      {href ? (
        <Link
          href={href}
          scroll={!keepsPlace}
          aria-current={isOpen ? "true" : undefined}
          className={`${opens} ${isOpen ? "text-accent" : ""}`}
        >
          {content}
        </Link>
      ) : onOpen ? (
        <button
          type="button"
          onClick={onOpen}
          className={`${opens} cursor-pointer`}
        >
          {content}
        </button>
      ) : (
        <div className={layout}>{content}</div>
      )}
      {marks && (
        <div className="order-last flex basis-full flex-wrap justify-between gap-y-2 pb-4 @2xl:order-0 @2xl:basis-auto @2xl:gap-x-2 @2xl:pb-0">
          {marks}
        </div>
      )}
      {action && (
        <div className="ml-auto max-w-full shrink-0 py-2">{action}</div>
      )}
      {below && <div className="basis-full pb-4">{below}</div>}
    </li>
  );
}
