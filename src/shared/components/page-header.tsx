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
    <div className="mb-5">
      {back && (
        <Link
          href={back.href}
          className="-ml-1 inline-flex min-h-11 items-center gap-1 text-sm font-medium text-accent underline-offset-4 hover:underline"
        >
          <Icon name="back" />
          {back.label}
        </Link>
      )}
      {/* As tall as a button, so every page starts at the same height. */}
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold wrap-anywhere">{title}</h1>
          {detail && <p className="wrap-anywhere text-muted">{detail}</p>}
        </div>
        {actions && (
          <div className="flex flex-wrap items-center gap-3">{actions}</div>
        )}
      </div>
    </div>
  );
}
