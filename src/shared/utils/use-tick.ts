import { useOptimistic, useState, useTransition } from "react";
import { hideNotice, showSaved } from "./notice";

/**
 * Something that saves by itself with one tap, such as a tick. It changes at
 * once, and goes back when it could not be saved. A notice says that it was,
 * and can undo it.
 */
export function useTick<Value>(
  value: Value,
  onTick: (value: Value) => Promise<boolean>,
) {
  const [shown, setShown] = useOptimistic(value);
  const [hasFailed, setHasFailed] = useState(false);
  const [, startTransition] = useTransition();

  function tick(next: Value) {
    startTransition(async () => {
      setShown(next);
      // Without a connection, it never gets an answer.
      const isSaved = await onTick(next).catch(() => false);
      if (isSaved) showSaved(() => onTick(shown));
      else hideNotice();
      startTransition(() => setHasFailed(!isSaved));
    });
  }

  return { shown, hasFailed, tick };
}
