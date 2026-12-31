"use client";

import { FieldBox, FieldFrame, type FieldFrameProps } from "./field-frame";
import { Icon } from "./icon";

type SelectFieldProps = FieldFrameProps & {
  options: { value: string; label: string }[];
  value: string;
  /** The empty choice doesn't count. */
  required?: boolean;
  onValueChange: (value: string) => void;
};

/** One choice from a list. The phone shows the list in its own way. */
export function SelectField({
  options,
  value,
  required,
  onValueChange,
  ...frame
}: SelectFieldProps) {
  return (
    <FieldFrame {...frame}>
      <FieldBox
        layout={frame.layout}
        room="pr-10"
        value={value}
        required={required}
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
      <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-muted">
        <Icon name="down" />
      </span>
    </FieldFrame>
  );
}
