"use client";

import { Field } from "@base-ui/react/field";
import type { ComponentProps, ReactNode } from "react";

export type FieldFrameProps = {
  label: string;
  hint?: string;
  error?: string;
  name?: string;
  disabled?: boolean;
  /** A small link across from the label. The Tab key reaches it after the field. */
  link?: ReactNode;
};

/** What is around every field: its label, hint, error and link. */
export function FieldFrame({
  label,
  hint,
  error,
  name,
  disabled,
  link,
  children,
}: FieldFrameProps & { children: ReactNode }) {
  return (
    <Field.Root
      name={name}
      disabled={disabled}
      invalid={Boolean(error)}
      className="relative flex min-w-0 flex-col gap-1.5"
    >
      <Field.Label className="text-sm font-semibold">{label}</Field.Label>
      <div className="relative">{children}</div>
      {link && <div className="absolute top-0 right-0 flex">{link}</div>}
      {hint && !error && (
        <Field.Description className="text-sm text-muted">
          {hint}
        </Field.Description>
      )}
      <Field.Error match={Boolean(error)} className="text-sm text-danger">
        {error}
      </Field.Error>
    </Field.Root>
  );
}

/** The box a person types or chooses in. The same for every field. */
export function FieldBox({
  hasSign = false,
  ...control
}: Omit<ComponentProps<typeof Field.Control>, "className"> & {
  /** Leaves room for a sign at the end, such as "€". */
  hasSign?: boolean;
}) {
  return (
    <Field.Control
      {...control}
      className={[
        "h-11 w-full min-w-0 appearance-none rounded-md border border-edge bg-surface text-base",
        "placeholder:text-muted data-disabled:cursor-not-allowed data-disabled:bg-soft data-disabled:text-muted data-invalid:border-danger",
        hasSign ? "pr-10 pl-4" : "px-4",
      ].join(" ")}
    />
  );
}
