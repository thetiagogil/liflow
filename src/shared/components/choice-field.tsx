"use client";

type ChoiceFieldProps = {
  /** Read by a screen reader. The choices explain themselves on screen. */
  label: string;
  name: string;
  options: { value: string; label: string }[];
  value: string;
  onValueChange: (value: string) => void;
  /** Shows these words first, and each choice as a circle at the end. */
  beside?: string;
  /** The chosen one can be tapped again, to go back to none. */
  canClear?: boolean;
};

/** One choice of two to five, all in sight. */
export function ChoiceField({
  label,
  name,
  options,
  value,
  onValueChange,
  beside,
  canClear = false,
}: ChoiceFieldProps) {
  return (
    <fieldset
      className={
        beside
          ? "flex min-h-14 flex-wrap items-center justify-end gap-1 py-1"
          : "flex flex-wrap gap-1 rounded-lg bg-soft p-1"
      }
    >
      <legend className="sr-only">{label}</legend>
      {beside && (
        <span aria-hidden="true" className="mr-auto">
          {beside}
        </span>
      )}
      {options.map((option) => (
        <label
          key={option.value}
          className={[
            "relative flex min-h-11 cursor-pointer items-center justify-center text-center font-medium has-focus-visible:outline-2 has-focus-visible:outline-accent",
            beside
              ? "size-11 rounded-full bg-canvas text-accent transition-colors has-checked:bg-accent has-checked:text-surface"
              : // As wide as its longest word, so that no word is cut in two.
                "max-w-full flex-1 rounded-lg px-2 py-1 text-sm wrap-break-word text-muted has-checked:bg-surface has-checked:text-accent",
          ].join(" ")}
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={option.value === value}
            onChange={() => onValueChange(option.value)}
            // A new choice comes here too, before it is the value.
            onClick={() => {
              if (canClear && option.value === value) onValueChange("");
            }}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}
