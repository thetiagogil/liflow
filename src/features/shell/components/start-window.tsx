"use client";

import { useState, type MouseEvent, type ReactNode } from "react";
import { Dialog } from "@/shared/components/dialog";
import type { ModuleStart } from "@/shared/module";

/** What a module asks first, and its first page. */
export type Start = ModuleStart & { page: string };

type StartWindowProps = { starts: Start[]; children: ReactNode };

/**
 * A link to a module that still has something to ask opens this window, and
 * the page stays. It catches the links here, so that no menu or row has to know.
 */
export function StartWindow({ starts, children }: StartWindowProps) {
  const [page, setPage] = useState<string>();
  const [open, setOpen] = useState(false);
  const start = starts.find((one) => one.page === page);

  // Once it has its answer, it doesn't open by itself when that is taken back.
  if (open && !start) setOpen(false);

  function catchLink(event: MouseEvent) {
    const link = (event.target as Element).closest("a");
    // A new tab opens as usual, and the page there asks.
    const isPlain = !(event.metaKey || event.ctrlKey || event.shiftKey);
    if (!link || !isPlain) return;
    const { origin, pathname } = new URL(link.href);
    const asks = starts.find((one) =>
      `${pathname}/`.startsWith(`${one.page}/`),
    );
    if (!asks || origin !== location.origin) return;

    event.preventDefault();
    setPage(asks.page);
    setOpen(true);
  }

  return (
    <>
      {/* Only the links inside are controls. Windows opened from here count. */}
      <div className="contents" onClickCapture={catchLink}>
        {children}
      </div>
      <Dialog title={start?.title ?? ""} open={open} onOpenChange={setOpen}>
        {start?.content}
      </Dialog>
    </>
  );
}
