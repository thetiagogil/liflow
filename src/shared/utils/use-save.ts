"use client";

import { useState, useTransition, type FormEvent } from "react";
import { createUndoId, showSaved } from "./notice";

/**
 * Sends a form, and keeps what went wrong. Nothing typed is lost, and
 * `onSaved` runs only when `save` gives no problem.
 */
export function useSave<Problem extends string>(
  save: (form: FormData) => Promise<Problem | null>,
  onSaved: () => void,
) {
  const [problem, setProblem] = useState<Problem | "unavailable" | null>(null);
  const [isPending, startTransition] = useTransition();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    send(new FormData(event.currentTarget));
  }

  /** For a second button, which saves something else. */
  function send(form: FormData) {
    startTransition(async () => {
      // Without a connection, `save` never gets an answer.
      const result = await save(form).catch(() => "unavailable" as const);
      startTransition(() => {
        setProblem(result);
        if (!result) onSaved();
      });
    });
  }

  return { problem, isPending, submit, send };
}

/**
 * The same, with a notice that can undo it. `save` gives the id to
 * `createClient`, which keeps what was there before.
 */
export function useSaveWithUndo<Problem extends string>(
  save: (form: FormData, undoId: string) => Promise<Problem | null>,
  onSaved: () => void,
) {
  return useSave(async (form) => {
    const undoId = createUndoId();
    const problem = await save(form, undoId);
    if (!problem) showSaved(undoId);

    return problem;
  }, onSaved);
}
