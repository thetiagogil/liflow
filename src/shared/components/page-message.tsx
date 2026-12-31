import type { ReactNode } from "react";

type PageMessageProps = {
  title: string;
  /** What happened, in one or two sentences. */
  detail: string;
  /** The button that gets out of here. */
  action: ReactNode;
};

/** What a whole page says when it can't show anything else. */
export function PageMessage({ title, detail, action }: PageMessageProps) {
  return (
    <div className="flex min-h-[70dvh] flex-col items-center justify-center px-5 text-center">
      <h1 className="text-xl font-semibold">{title}</h1>
      <p className="mt-2 mb-6 max-w-xs text-muted">{detail}</p>
      {action}
    </div>
  );
}
