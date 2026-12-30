import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./icon";

type PageHeaderProps = {
  title: string;
  detail?: string;
  /** The page this one is inside of. */
  back?: { label: string; href: string };
  /** What a person can do on this page. */
  actions?: ReactNode;
};

/** The title of a page, with its buttons at the end. */
export function PageHeader({ title, detail, back, actions }: PageHeaderProps) {
  return (
    <div className="mb-8">
      {back && (
        <Link
          href={back.href}
          className="mb-2 -ml-1 inline-flex min-h-11 items-center gap-1 text-sm font-medium text-accent underline-offset-4 hover:underline"
        >
          <Icon name="back" />
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <div className="min-w-0">
          <h1 className="text-xl font-medium wrap-anywhere">{title}</h1>
          {detail && <p className="mt-1 wrap-anywhere text-muted">{detail}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
      </div>
    </div>
  );
}
