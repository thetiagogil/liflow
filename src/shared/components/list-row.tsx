import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./icon";

type ListRowProps = {
  title: string;
  detail?: string;
  /** What stands at the end, such as an amount. */
  value?: string;
  /** A thin line that fills up, from 0 to 1. Above 1, it is too much. */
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
  /** Starts at the top of the row, for lists with rows side by side. */
  fromTop?: boolean;
  /** The detail in columns, for when the list is wide. */
  columns?: string[];
  /** A box to tick, first in the row. */
  before?: ReactNode;
  /** Buttons at the end. */
  action?: ReactNode;
};

/** One line of a list. Goes inside a `ul` or an `ol`. */
export function ListRow({
  title,
  detail,
  value,
  progress,
  href,
  onOpen,
  keepsPlace = false,
  isOpen = false,
  mark,
  picture,
  fromTop = false,
  columns,
  before,
  action,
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
        className={`flex min-w-0 ${action ? "grow basis-28" : "flex-1"} flex-wrap gap-x-3 gap-y-2 ${fromTop ? "items-start" : "items-center"}`}
      >
        <span className="flex min-w-0 grow basis-28 flex-col">
          <span className="font-medium wrap-break-word">{title}</span>
          {detail && (
            <span
              className={`text-sm text-muted ${columns ? "@2xl:hidden" : ""}`}
            >
              {detail}
            </span>
          )}
          {/* The words beside it say the same. */}
          {progress !== undefined && (
            <span
              aria-hidden="true"
              className="mt-1.5 h-1.5 overflow-hidden rounded-md bg-line"
            >
              <span
                className={`block h-full rounded-md ${progress > 1 ? "bg-danger" : "bg-accent"}`}
                style={{ width: `${Math.min(progress, 1) * 100}%` }}
              />
            </span>
          )}
        </span>
        {columns?.map((text, index) => (
          <span
            key={index}
            className="hidden min-w-0 grow basis-28 text-sm text-muted @2xl:block"
          >
            {text}
          </span>
        ))}
        {value && (
          <span
            // The same width in every row, so that the columns are in line.
            className={`ml-auto text-right font-semibold whitespace-nowrap ${columns ? "@2xl:min-w-32" : ""}`}
          >
            {value}
          </span>
        )}
      </span>
      {action && (
        <span className="ml-auto flex max-w-full flex-wrap items-center justify-end gap-2">
          {action}
        </span>
      )}
    </>
  );
  const layout = `flex min-h-14 min-w-0 flex-1 ${fromTop ? "items-start" : "items-center"} gap-x-3 gap-y-2 py-2 ${action ? "flex-wrap" : ""}`;
  const opens = `${layout} transition-colors hover:text-accent`;

  return (
    <li className="flex items-center border-t border-line first:border-t-0">
      {before}
      {href ? (
        <Link
          href={href}
          scroll={!keepsPlace}
          aria-current={isOpen ? "true" : undefined}
          className={`${opens} ${isOpen ? "text-accent" : ""}`}
        >
          {content}
          <Icon name="forward" />
        </Link>
      ) : onOpen ? (
        <button
          type="button"
          onClick={onOpen}
          className={`${opens} cursor-pointer text-left`}
        >
          {content}
          <Icon name="forward" />
        </button>
      ) : (
        <div className={layout}>{content}</div>
      )}
    </li>
  );
}
