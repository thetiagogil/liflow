"use client";

import { useEffect, useRef, useState } from "react";

export type SaveStatus = "saving" | "saved" | "failed";

/** How long a person stops typing before it is saved. */
const pause = 800;

/**
 * Keeps a value and saves it by itself: after a pause in typing, or at once
 * with `saveNow`, for when the person leaves the field. `isRight` holds back
 * what is still half written.
 */
export function useAutoSave<Value>(
  first: Value,
  {
    save,
    isRight = () => true,
    onStatus,
  }: {
    /** Gives whether it was saved. */
    save: (value: Value) => Promise<boolean>;
    isRight?: (value: Value) => boolean;
    onStatus: (status: SaveStatus) => void;
  },
) {
  const [value, setValue] = useState(first);
  const saved = useRef(JSON.stringify(first));
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function send(next: Value) {
    clearTimeout(timer.current);
    const text = JSON.stringify(next);
    if (text === saved.current || !isRight(next)) return;

    saved.current = text;
    onStatus("saving");
    // Without a connection, `save` never gets an answer.
    const isSaved = await save(next).catch(() => false);
    // Something newer is already on its way.
    if (saved.current !== text) return;

    // Tried again when the person leaves the field.
    if (!isSaved) saved.current = "";
    onStatus(isSaved ? "saved" : "failed");
  }

  function change(next: Value) {
    setValue(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => send(next), pause);
  }

  return { value, change, saveNow: (next: Value = value) => send(next) };
}
