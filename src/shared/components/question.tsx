"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useTransition } from "react";
import { Button } from "./button";

type QuestionProps = {
  detail: string;
  /** The words of the yes, which is red. */
  yes: string;
  onConfirm: () => Promise<void>;
  onCancel: () => void;
};

/** Asks before something that can't be undone. Goes inside a `Dialog`. */
export function Question({ detail, yes, onConfirm, onCancel }: QuestionProps) {
  const t = useTranslations("dialog");
  const text = useRef<HTMLParagraphElement>(null);
  const [isPending, startTransition] = useTransition();

  // It can take the place of a form, so the cursor and a screen reader follow.
  useEffect(() => text.current?.focus(), []);

  return (
    <div className="flex flex-col gap-6">
      <p ref={text} tabIndex={-1} className="text-muted outline-none">
        {detail}
      </p>
      <div className="flex flex-wrap gap-3">
        <div className="grow">
          <Button look="soft" size="large" wide onClick={onCancel}>
            {t("cancel")}
          </Button>
        </div>
        <div className="grow">
          <Button
            look="dangerMain"
            size="large"
            wide
            disabled={isPending}
            onClick={() => startTransition(onConfirm)}
          >
            {yes}
          </Button>
        </div>
      </div>
    </div>
  );
}
