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
  /** Shows an empty circle first: this is still to do. */
  mark?: boolean;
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
  mark = false,
  before,
  action,
}: ListRowProps) {
  const content = (
    <>
      {mark && (
        <span className="size-5 shrink-0 rounded-full border-2 border-edge" />
      )}
      <span
        className={`flex min-w-0 flex-col ${action ? "grow basis-28" : "flex-1"}`}
      >
        <span className="font-medium wrap-break-word">{title}</span>
        {detail && <span className="text-sm text-muted">{detail}</span>}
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
      {value && (
        <span className="font-semibold whitespace-nowrap">{value}</span>
      )}
      {action && (
        <span className="flex max-w-full flex-wrap gap-2">{action}</span>
      )}
    </>
  );
  // With large text, the buttons go to a line of their own.
  const layout = `flex min-h-14 min-w-0 flex-1 items-center gap-x-4 gap-y-2 py-2 ${action ? "flex-wrap" : ""}`;
  const opens = `${layout} transition-colors hover:text-accent`;

  return (
    <li className="flex items-center border-t border-line first:border-t-0">
      {before}
      {href ? (
        <Link href={href} className={opens}>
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
