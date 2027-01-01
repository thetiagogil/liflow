"use client";

import { TextField, type TextFieldProps } from "./text-field";

/** A note, which takes more lines when it is long. Enter saves the form. */
export function NoteField(
  props: Pick<
    TextFieldProps,
    "defaultValue" | "hint" | "label" | "maxLength" | "onValueChange" | "value"
  >,
) {
  return (
    <TextField
      {...props}
      name="note"
      autoComplete="off"
      grows
      onKeyDown={(event) => {
        if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
        event.preventDefault();
        event.currentTarget.form?.requestSubmit();
      }}
    />
  );
}
