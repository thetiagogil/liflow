"use client";

import { useTranslations } from "next-intl";
import type { ComponentProps, ReactNode } from "react";
import {
  FieldBox,
  FieldFrame,
  useFieldLayout,
  type FieldFrameProps,
} from "./field-frame";

export type TextFieldProps = FieldFrameProps &
  Pick<
    ComponentProps<typeof FieldBox>,
    | "autoComplete"
    | "defaultValue"
    | "inputMode"
    | "maxLength"
    | "onBlur"
    | "onKeyDown"
    | "onValueChange"
    | "placeholder"
    | "readOnly"
    | "required"
    | "type"
    | "value"
  > & {
    /** A short sign after the text, such as "€". */
    suffix?: string;
    /** A round button inside, at the end, such as the one that searches. */
    button?: ReactNode;
    /** Takes more lines when the words don't fit in one. */
    grows?: boolean;
  };

export function TextField({
  label,
  hideLabel,
  layout: ownLayout,
  hint,
  error,
  suffix,
  button,
  grows = false,
  link,
  name,
  disabled,
  ...control
}: TextFieldProps) {
  const layout = useFieldLayout(ownLayout);
  const isBeside = layout !== "above";
  const t = useTranslations("textField");
  // In a row, an empty box is too small to say what it is for.
  const hasWords = !control.type || control.type === "text";
  const placeholder =
    control.placeholder ??
    (layout === "row" && hasWords ? t("write") : undefined);

  return (
    <FieldFrame
      {...{ label, hideLabel, layout, hint, error, link, name, disabled }}
    >
      <FieldBox
        {...control}
        placeholder={placeholder}
        layout={layout}
        render={
          grows ? (
            <textarea
              rows={1}
              className="block field-sizing-content resize-none py-2.5"
            />
          ) : undefined
        }
        room={
          button
            ? "pr-12"
            : suffix
              ? isBeside
                ? "not-placeholder-shown:pr-10"
                : "pr-10"
              : ""
        }
      />
      {suffix && (
        <span
          className={`pointer-events-none absolute inset-y-0 right-4 flex items-center ${isBeside ? "font-medium text-accent peer-placeholder-shown:hidden" : "text-muted"}`}
        >
          {suffix}
        </span>
      )}
      {button && <div className="absolute top-0 right-0">{button}</div>}
    </FieldFrame>
  );
}
