"use client";

import { useContext, type ReactNode } from "react";
import { Button } from "./button";
import { DialogContext } from "./dialog-context";
import { FormError } from "./form-error";

type FormActionsProps = {
  /** What went wrong with the whole form. */
  error?: string;
  /** The main button, and others below it. */
  children: ReactNode;
};

/**
 * The end of a form: what went wrong, and its buttons. In a window they are
 * always in sight, with the red button of the window beside them.
 */
export function FormActions({ error, children }: FormActionsProps) {
  const dialog = useContext(DialogContext);
  const removal = dialog?.removal;

  return (
    <div
      data-form-actions
      className={
        dialog
          ? // The fade shows that there is more below.
            "sticky -bottom-(--window-end) z-1 -mx-(--window-side) -mb-(--window-end) flex flex-col gap-3 bg-surface px-(--window-side) pt-2 pb-(--window-end) before:pointer-events-none before:absolute before:inset-x-0 before:bottom-full before:h-5 before:bg-linear-to-t before:from-surface"
          : "flex flex-col gap-5"
      }
    >
      <FormError>{error}</FormError>
      <div className="flex gap-3">
        {removal && !removal.inWords && (
          <Button
            look="danger"
            size="large"
            icon="bin"
            iconOnly
            onClick={dialog?.remove}
          >
            {removal.label}
          </Button>
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          {children}
          {removal?.inWords && (
            <Button look="danger" wide onClick={dialog?.remove}>
              {removal.label}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
