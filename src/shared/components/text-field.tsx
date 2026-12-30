"use client";

import type { ComponentProps } from "react";
import { FieldBox, FieldFrame, type FieldFrameProps } from "./field-frame";

export type TextFieldProps = FieldFrameProps &
  Pick<
    ComponentProps<typeof FieldBox>,
    | "autoComplete"
    | "defaultValue"
    | "inputMode"
    | "maxLength"
    | "onBlur"
    | "onValueChange"
    | "placeholder"
    | "required"
    | "type"
    | "value"
  > & {
    /** A short sign after the text, such as "€". */
    suffix?: string;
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
    <FieldFrame {...{ label, hint, error, link, name, disabled }}>
      <FieldBox {...control} hasSign={Boolean(suffix)} />
      {suffix && (
        <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-muted">
          {suffix}
        </span>
      )}
    </FieldFrame>
  );
}
