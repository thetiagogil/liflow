"use client";

import { createContext, useContext } from "react";

/** What the red button of a window does, after a question and a yes. */
export type Removal = {
  /** The words on the button, such as "Apagar". */
  label: string;
  /** The question, and what happens after a yes. */
  title: string;
  detail: string;
  /** Shows the words instead of a bin, when it does more than delete. */
  inWords?: boolean;
  onConfirm: () => Promise<void>;
};

type OpenDialog = {
  close: () => void;
  removal?: Removal;
  /** Shows the question of the red button, in the same window. */
  ask: () => void;
};

/** The window around this, if there is one. */
export const DialogContext = createContext<OpenDialog | null>(null);

/** Closes the window this is in. For content that comes from elsewhere. */
export function useCloseDialog() {
  const dialog = useContext(DialogContext);

  return () => dialog?.close();
}
