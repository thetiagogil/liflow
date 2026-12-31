import { useOptimistic, useState, useTransition } from "react";

/**
 * Something ticked that saves by itself. It changes at once, and goes back when
 * it could not be saved.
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
      startTransition(() => setHasFailed(!isSaved));
    });
  }

  return { shown, hasFailed, tick };
}
