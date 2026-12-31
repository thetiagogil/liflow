"use client";

import { useTranslations } from "next-intl";
import { useOptimistic, useState, useTransition } from "react";
import { CheckboxField } from "./checkbox-field";
import { FormError } from "./form-error";

type TickRowProps = {
  title: string;
  detail?: string;
  isDone: boolean;
  /** Saves it, and gives whether it worked. */
  onTick: (isDone: boolean) => Promise<boolean>;
};

/** One line of a list that is ticked when it is done. It saves by itself. */
export function TickRow({ title, detail, isDone, onTick }: TickRowProps) {
  const t = useTranslations("tick");
  const [shown, setShown] = useOptimistic(isDone);
  const [hasFailed, setHasFailed] = useState(false);
  const [, startTransition] = useTransition();

  function tick(next: boolean) {
    startTransition(async () => {
      setShown(next);
      // Without a connection, it never gets an answer.
      const isSaved = await onTick(next).catch(() => false);
      startTransition(() => setHasFailed(!isSaved));
    });
  }

  return (
    // As tall as the other rows, and all of it can be pressed.
    <li className="grid min-h-15 items-center">
      <CheckboxField
        name="done"
        label={title}
        detail={detail}
        checked={shown}
        onCheckedChange={tick}
      />
      <FormError>{hasFailed ? t("failed") : undefined}</FormError>
    </li>
  );
}
