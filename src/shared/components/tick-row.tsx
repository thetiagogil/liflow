"use client";

import { useTranslations } from "next-intl";
import { useTick } from "../utils/use-tick";
import { CheckboxField } from "./checkbox-field";
import { FormError } from "./form-error";

type TickRowProps = {
  title: string;
  detail?: string;
  isDone: boolean;
  /** Can't be changed now. */
  disabled?: boolean;
  /** Saves it, and gives whether it worked. */
  onTick: (isDone: boolean) => Promise<boolean>;
};

/** One line of a list that is ticked when it is done. It saves by itself. */
export function TickRow({
  title,
  detail,
  isDone,
  disabled,
  onTick,
}: TickRowProps) {
  const t = useTranslations("tick");
  const { shown, hasFailed, tick } = useTick(isDone, onTick);

  return (
    // As tall as the other rows, and all of it can be pressed.
    <li className="grid min-h-15 items-center border-line not-first:border-t">
      <CheckboxField
        name="done"
        label={title}
        detail={detail}
        checked={shown}
        disabled={disabled}
        onCheckedChange={tick}
      />
      <FormError>{hasFailed ? t("failed") : undefined}</FormError>
    </li>
  );
}
