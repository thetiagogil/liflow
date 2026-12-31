"use client";

import { Icon } from "./icon";

type CheckboxFieldProps = {
  label: string;
  /** More about it, below the label. */
  detail?: string;
  /** Keeps the label only for screen readers, when a row says it already. */
  hideLabel?: boolean;
  name: string;
  /** What the form sends when it is on, for boxes that share a name. */
  value?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  /** Can't be changed, such as something that is always on. */
  disabled?: boolean;
  /** Shows these few letters in a circle, for several side by side. */
  circle?: string;
};

/** Something that is on or off. */
export function CheckboxField({
  label,
  detail,
  hideLabel = false,
  name,
  value,
  checked,
  onCheckedChange,
  disabled = false,
  circle,
}: CheckboxFieldProps) {
  return (
    <label
      className={`relative flex min-h-11 min-w-11 items-center ${disabled ? "text-muted" : "cursor-pointer"} has-focus-visible:outline-2 has-focus-visible:outline-accent ${circle ? `size-11 justify-center rounded-full text-sm font-medium transition-colors ${disabled ? "bg-soft" : "bg-canvas text-accent"} has-checked:bg-accent has-checked:text-surface` : "gap-3 rounded-md"}`}
    >
      <input
        type="checkbox"
        name={name}
        value={value}
        checked={checked}
        disabled={disabled}
        onChange={(event) => onCheckedChange(event.target.checked)}
        className="absolute inset-0 cursor-[inherit] opacity-0"
      />
      {circle ? (
        <span aria-hidden="true">{circle}</span>
      ) : (
        <span
          aria-hidden="true"
          className={`flex size-7 shrink-0 items-center justify-center rounded-sm border-2 ${disabled ? "border-line bg-line" : checked ? "border-accent bg-accent text-surface" : "border-edge"}`}
        >
          {checked && <Icon name="check" />}
        </span>
      )}
      <span
        className={hideLabel || circle ? "sr-only" : "min-w-0 wrap-anywhere"}
      >
        {label}
        {detail && <span className="block text-sm text-muted">{detail}</span>}
      </span>
    </label>
  );
}
