"use client";

import { useState } from "react";
import { Button } from "./button";
import { Dialog } from "./dialog";
import { Question } from "./question";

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

  return (
    <>
      <Button look="soft" onClick={() => setOpen(true)}>
        {children}
      </Button>
      <Dialog title={title} open={open} onOpenChange={setOpen}>
        <Question
          {...{ detail, onConfirm }}
          yes={children}
          onCancel={() => setOpen(false)}
        />
      </Dialog>
    </>
  );
}
