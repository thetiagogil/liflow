import type { ReactNode } from "react";

type PageHeaderProps = {
  title: string;
  detail?: string;
  /** What a person can do on this page. */
  actions?: ReactNode;
};

/** The title of a page, with its buttons at the end. */
export function PageHeader({ title, detail, actions }: PageHeaderProps) {
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
      <div className="min-w-0">
        <h1 className="text-xl font-medium wrap-anywhere">{title}</h1>
        {detail && <p className="mt-1 text-muted">{detail}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </div>
  );
}
