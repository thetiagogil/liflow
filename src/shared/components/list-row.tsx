import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./icon";

type ListRowProps = {
  title: string;
  detail?: string;
  /** What stands at the end, such as an amount. */
  value?: string;
  /** Makes the whole row open a page. */
  href?: string;
  /** Makes the whole row open a window. */
  onOpen?: () => void;
  /** Shows an empty circle first: this is still to do. */
  mark?: boolean;
  /** Buttons at the end. */
  action?: ReactNode;
};

/** One line of a list. Goes inside a `ul` or an `ol`. */
export function ListRow({
  title,
  detail,
  value,
  href,
  onOpen,
  mark = false,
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
  const layout = `flex min-h-14 items-center gap-x-4 gap-y-2 py-2 ${action ? "flex-wrap" : ""}`;

  return (
    <li className="border-t border-line first:border-t-0">
      {href ? (
        <Link
          href={href}
          className={`${layout} transition-colors hover:text-accent`}
        >
          {content}
          <Icon name="forward" />
        </Link>
      ) : onOpen ? (
        <button
          type="button"
          onClick={onOpen}
          className={`${layout} w-full cursor-pointer text-left transition-colors hover:text-accent`}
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
