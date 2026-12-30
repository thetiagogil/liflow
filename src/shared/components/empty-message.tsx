import type { ReactNode } from "react";

type EmptyMessageProps = {
  title: string;
  /** What to do next, in one sentence. */
  detail: string;
  /** A button that does it. */
  action?: ReactNode;
  /** Draws a dashed box around it, to hold the place of a list. */
  boxed?: boolean;
};

/** What a page or a list shows while it has nothing in it. */
export function EmptyMessage({
  title,
  detail,
  action,
  boxed = false,
}: EmptyMessageProps) {
  return (
    <div
      className={`flex flex-col items-center gap-1 px-5 py-10 text-center ${boxed ? "mt-2 rounded-lg border border-dashed border-edge" : ""}`}
    >
      <p className="text-lg font-medium">{title}</p>
      <p className="max-w-xs text-muted">{detail}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
