"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { centsToText, parseCents } from "../utils/money";
import { TextField, type TextFieldProps } from "./text-field";

type MoneyFieldProps = Pick<
  TextFieldProps,
  "disabled" | "error" | "hint" | "label" | "name" | "required"
> & {
  /** The amount at the start, in cents. */
  defaultCents?: number;
  /** For a balance, which can be below zero. */
  canBeNegative?: boolean;
  /** Gives whole cents, or null while the text isn't an amount. */
  onCentsChange?: (cents: number | null) => void;
};

export function MoneyField({
  defaultCents,
  canBeNegative = false,
  onCentsChange,
  error,
  ...field
}: MoneyFieldProps) {
  const t = useTranslations("moneyField");
  const [text, setText] = useState(
    defaultCents === undefined ? "" : centsToText(defaultCents),
  );
  const [isWrong, setIsWrong] = useState(false);

  function read(typed: string) {
    const cents = parseCents(typed);

    return cents !== null && cents < 0 && !canBeNegative ? null : cents;
  }

  function change(next: string) {
    setText(next);
    setIsWrong(false);
    onCentsChange?.(read(next));
  }

  function leave() {
    const cents = read(text);

    if (cents !== null) setText(centsToText(cents));
    setIsWrong(cents === null && text.trim() !== "");
  }

  return (
    <TextField
      {...field}
      // The number keyboard of a phone has no minus sign.
      inputMode={canBeNegative ? "text" : "decimal"}
      autoComplete="off"
      placeholder="0,00"
      suffix="€"
      value={text}
      onValueChange={change}
      onBlur={leave}
      error={isWrong ? t("invalid") : error}
    />
  );
}
