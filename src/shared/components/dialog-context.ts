"use client";

import { createContext, useContext } from "react";

/** What the red button of a window does. */
export type Removal = {
  /** The words on the button, such as "Apagar". */
  label: string;
  /** Shows the words instead of a bin, when it does more than delete. */
  inWords?: boolean;
} & (
  | {
      /** Deletes one thing at once, with a notice that can undo it. */
      onDelete: (undoId: string) => Promise<void>;
    }
  | {
      /** For what can't be undone: the question, and what a yes does. */
      title: string;
      detail: string;
      onConfirm: () => Promise<void>;
    }
);

type OpenDialog = {
  close: () => void;
  removal?: Removal;
  /** The red button: it deletes, or shows its question in the same window. */
  remove: () => void;
};

/** The window around this, if there is one. */
export const DialogContext = createContext<OpenDialog | null>(null);

/** Closes the window this is in. For content that comes from elsewhere. */
export function useCloseDialog() {
  const dialog = useContext(DialogContext);

  return () => dialog?.close();
}
