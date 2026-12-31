"use client";

import { useState, useTransition } from "react";
import { Button } from "./button";
import { Dialog } from "./dialog";

type ConfirmButtonProps = {
  children: string;
  /** The question, and what happens after a yes. */
  title: string;
  detail: string;
  onConfirm: () => Promise<void>;
};

/** A button for what can't be undone. It asks first, and the yes is red. */
export function ConfirmButton({
  children,
  title,
  detail,
  onConfirm,
}: ConfirmButtonProps) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  return (
    <>
      <Button look="soft" onClick={() => setOpen(true)}>
        {children}
      </Button>
      <Dialog title={title} open={open} onOpenChange={setOpen}>
        <p className="mb-6 text-muted">{detail}</p>
        <Button
          look="danger"
          size="large"
          wide
          disabled={isPending}
          onClick={() => startTransition(onConfirm)}
        >
          {children}
        </Button>
      </Dialog>
    </>
  );
}
