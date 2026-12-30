import Link from "next/link";
import { Icon } from "./icon";

type ListRowProps = {
  title: string;
  detail?: string;
  /** What stands at the end, such as an amount. */
  value?: string;
  /** Makes the whole row open a page. */
  href?: string;
};

/** One line of a list. Goes inside a `ul` or an `ol`. */
export function ListRow({ title, detail, value, href }: ListRowProps) {
  const content = (
    <>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="font-medium wrap-break-word">{title}</span>
        {detail && <span className="text-sm text-muted">{detail}</span>}
      </span>
      {value && (
        <span className="font-semibold whitespace-nowrap">{value}</span>
      )}
    </>
  );
  const layout = "flex min-h-14 items-center gap-4 py-2";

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
      ) : (
        <div className={layout}>{content}</div>
      )}
    </li>
  );
}
