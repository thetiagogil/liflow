"use client";

import { FieldBox, FieldFrame, type FieldFrameProps } from "./field-frame";
import { Icon } from "./icon";

type SelectFieldProps = FieldFrameProps & {
  options: { value: string; label: string }[];
  value: string;
  onValueChange: (value: string) => void;
};

/** One choice from a list. The phone shows the list in its own way. */
export function SelectField({
  options,
  value,
  onValueChange,
  ...frame
}: SelectFieldProps) {
  return (
    <FieldFrame {...frame}>
      <FieldBox
        hasSign
        value={value}
        onValueChange={onValueChange}
        render={
          <select>
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        }
      />
      <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-muted">
        <Icon name="down" />
      </span>
    </FieldFrame>
  );
}
