"use client";

import { Field } from "@base-ui/react/field";
import type { ComponentProps, ReactNode } from "react";

export type TextFieldProps = Pick<
  ComponentProps<typeof Field.Control>,
  | "autoComplete"
  | "defaultValue"
  | "disabled"
  | "inputMode"
  | "name"
  | "onBlur"
  | "onValueChange"
  | "placeholder"
  | "required"
  | "type"
  | "value"
> & {
  label: string;
  hint?: string;
  error?: string;
  /** A short sign after the text, such as "€". */
  suffix?: string;
  /** A small link across from the label. The Tab key reaches it after the field. */
  link?: ReactNode;
};

export function TextField({
  label,
  hint,
  error,
  suffix,
  link,
  name,
  disabled,
  ...control
}: TextFieldProps) {
  return (
    <Field.Root
      name={name}
      disabled={disabled}
      invalid={Boolean(error)}
      className="relative flex flex-col gap-1.5"
    >
      <Field.Label className="text-sm font-semibold">{label}</Field.Label>
      <div className="relative">
        <Field.Control
          {...control}
          className={[
            "h-11 w-full rounded-md border border-edge bg-surface text-base",
            "placeholder:text-muted data-disabled:cursor-not-allowed data-disabled:bg-soft data-disabled:text-muted data-invalid:border-danger",
            suffix ? "pr-10 pl-4" : "px-4",
          ].join(" ")}
        />
        {suffix && (
          <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-muted">
            {suffix}
          </span>
        )}
      </div>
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
