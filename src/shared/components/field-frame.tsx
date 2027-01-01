"use client";

import { Field } from "@base-ui/react/field";
import type { ComponentProps, ReactNode } from "react";

/**
 * The label above the field, or beside it with a small coloured field at the
 * end, for a page that is filled in little by little.
 */
type FieldLayout = "above" | "beside";

export type FieldFrameProps = {
  label: string;
  /** Keeps the label only for screen readers, when the page says it already. */
  hideLabel?: boolean;
  layout?: FieldLayout;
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
  hideLabel = false,
  layout = "above",
  hint,
  error,
  name,
  disabled,
  link,
  children,
}: FieldFrameProps & { children: ReactNode }) {
  const isBeside = layout === "beside";

  return (
    <Field.Root
      name={name}
      disabled={disabled}
      invalid={Boolean(error)}
      className={`relative flex min-w-0 ${isBeside ? "min-h-14 flex-wrap items-center gap-x-4 gap-y-1 py-1" : "flex-col gap-1.5"}`}
    >
      <Field.Label
        className={
          hideLabel ? "sr-only" : isBeside ? "" : "text-sm font-medium"
        }
      >
        {label}
      </Field.Label>
      <div
        data-on-white
        className={`relative ${isBeside ? "flex w-0 min-w-32 flex-1 justify-end" : ""}`}
      >
        {children}
      </div>
      {link && <div className="absolute top-0 right-0 flex">{link}</div>}
      {hint && !error && (
        <Field.Description
          className={`text-sm text-muted ${isBeside ? "w-full" : ""}`}
        >
          {hint}
        </Field.Description>
      )}
      <Field.Error
        match={Boolean(error)}
        className={`text-sm text-danger ${isBeside ? "w-full" : ""}`}
      >
        {error}
      </Field.Error>
    </Field.Root>
  );
}

const boxes = {
  // A date has less space at its end, so that it fits beside an hour on a phone.
  above:
    "w-full bg-soft px-5 [&[type=date]]:pr-3 text-base placeholder:text-muted in-data-on-colour:bg-surface in-data-on-colour:text-ink",
  // As wide as its words. The browser puts its clock in a time, and its
  // hours at the start: here it has no clock and they are in the middle.
  beside:
    "field-sizing-content max-w-full min-w-32 bg-canvas px-4 text-center text-base font-medium text-accent placeholder:text-accent [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-date-and-time-value]:text-center [&::-webkit-datetime-edit]:flex [&::-webkit-datetime-edit]:justify-center",
};

/** The box a person types or chooses in. The same for every field. */
export function FieldBox({
  layout = "above",
  room = "",
  ...control
}: Omit<ComponentProps<typeof Field.Control>, "className"> & {
  layout?: FieldLayout;
  /** Leaves room inside, such as "pr-10" for a sign at the end. */
  room?: string;
}) {
  return (
    <Field.Control
      {...control}
      className={[
        "peer min-h-11 min-w-0 appearance-none rounded-lg border border-transparent",
        "data-disabled:cursor-not-allowed data-disabled:text-muted data-invalid:border-danger",
        boxes[layout],
        room,
      ].join(" ")}
    />
  );
}
