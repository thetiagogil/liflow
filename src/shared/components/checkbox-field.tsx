"use client";

import { Icon } from "./icon";

type CheckboxFieldProps = {
  label: string;
  /** Keeps the label only for screen readers, when a row says it already. */
  hideLabel?: boolean;
  name: string;
  /** What the form sends when it is on, for boxes that share a name. */
  value?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
};

/** Something that is on or off. */
export function CheckboxField({
  label,
  hideLabel = false,
  name,
  value,
  checked,
  onCheckedChange,
}: CheckboxFieldProps) {
  return (
    <label className="relative flex min-h-11 min-w-11 cursor-pointer items-center gap-3 rounded-md has-focus-visible:outline-2 has-focus-visible:outline-accent">
      <input
        type="checkbox"
        name={name}
        value={value}
        checked={checked}
        onChange={(event) => onCheckedChange(event.target.checked)}
        className="absolute inset-0 cursor-pointer opacity-0"
      />
      <span
        aria-hidden="true"
        className={`flex size-7 shrink-0 items-center justify-center rounded-sm border-2 ${checked ? "border-accent bg-accent text-surface" : "border-edge"}`}
      >
        {checked && <Icon name="check" />}
      </span>
      <span className={hideLabel ? "sr-only" : undefined}>{label}</span>
    </label>
  );
}
