import { useOptimistic, useState, useTransition } from "react";
import { hideNotice, showSaved } from "./notice";

/**
 * Something ticked that saves by itself. It changes at once, and goes back when
 * it could not be saved. A notice says that it was, and can undo it.
 */
export function useTick(
  isDone: boolean,
  onTick: (isDone: boolean) => Promise<boolean>,
) {
  const [shown, setShown] = useOptimistic(isDone);
  const [hasFailed, setHasFailed] = useState(false);
  const [, startTransition] = useTransition();

  function tick(next: boolean) {
    startTransition(async () => {
      setShown(next);
      // Without a connection, it never gets an answer.
      const isSaved = await onTick(next).catch(() => false);
      if (isSaved) showSaved(() => onTick(!next));
      else hideNotice();
      startTransition(() => setHasFailed(!isSaved));
    });
  }

  return { shown, hasFailed, tick };
}
