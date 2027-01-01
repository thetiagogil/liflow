"use client";

import type { ReactNode } from "react";
import { useFieldLayout } from "./field-frame";

type FieldsProps = {
  /** On a page, short ones are side by side when there is room. */
  short?: boolean;
  children: ReactNode;
};

/** Holds the fields of a form: rows in a window, and with more space on a page. */
export function Fields({ short = false, children }: FieldsProps) {
  const isInRows = useFieldLayout() === "row";
  const onPage = short
    ? "grid grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] gap-5"
    : "flex flex-col gap-5";

  return <div className={isInRows ? "flex flex-col" : onPage}>{children}</div>;
}
