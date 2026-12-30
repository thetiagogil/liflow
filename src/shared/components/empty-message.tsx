import type { ReactNode } from "react";

type EmptyMessageProps = {
  title: string;
  /** What to do next, in one sentence. */
  detail: string;
  /** A button that does it. */
  action?: ReactNode;
};

/** What a page or a list shows while it has nothing in it. */
export function EmptyMessage({ title, detail, action }: EmptyMessageProps) {
  return (
    <div className="flex flex-col items-center gap-1 px-5 py-10 text-center">
      <p className="text-lg font-medium">{title}</p>
      <p className="max-w-xs text-muted">{detail}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
