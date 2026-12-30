"use client";

type ChoiceFieldProps = {
  /** Read by a screen reader. The choices explain themselves on screen. */
  label: string;
  name: string;
  options: { value: string; label: string }[];
  value: string;
  onValueChange: (value: string) => void;
};

/** One choice of two or three, all in sight. */
export function ChoiceField({
  label,
  name,
  options,
  value,
  onValueChange,
}: ChoiceFieldProps) {
  return (
    <fieldset className="flex gap-1 rounded-md bg-soft p-1">
      <legend className="sr-only">{label}</legend>
      {options.map((option) => (
        <label
          key={option.value}
          className="relative flex min-h-11 min-w-0 flex-1 cursor-pointer items-center justify-center rounded-md px-2 py-1 text-center text-sm font-semibold wrap-anywhere text-muted has-checked:bg-surface has-checked:text-accent has-focus-visible:outline-2 has-focus-visible:outline-accent"
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={option.value === value}
            onChange={() => onValueChange(option.value)}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}
