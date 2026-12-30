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
  /** Gives whole cents, or null while the text isn't an amount. */
  onCentsChange?: (cents: number | null) => void;
};

export function MoneyField({
  defaultCents,
  onCentsChange,
  error,
  ...field
}: MoneyFieldProps) {
  const t = useTranslations("moneyField");
  const [text, setText] = useState(
    defaultCents === undefined ? "" : centsToText(defaultCents),
  );
  const [isWrong, setIsWrong] = useState(false);

  function change(next: string) {
    setText(next);
    setIsWrong(false);
    onCentsChange?.(parseCents(next));
  }

  function leave() {
    const cents = parseCents(text);

    if (cents !== null) setText(centsToText(cents));
    setIsWrong(cents === null && text.trim() !== "");
  }

  return (
    <TextField
      {...field}
      inputMode="decimal"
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
