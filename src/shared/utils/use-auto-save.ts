"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { hideNotice, showSaved } from "./notice";

export type SaveStatus = "saved" | "failed";

/** How long a person stops typing before it is saved. */
const pause = 800;

/** How long until what failed is tried again. It doubles each time. */
const firstWait = 5_000;
const longestWait = 60_000;

/**
 * Keeps a value and saves it by itself: after a pause in typing, or at once
 * with `saveNow`, for when the person leaves the field. It is also saved at once
 * when they leave the page, and the browser asks before it closes too early.
 * What fails is tried again while the page is open, and stays "failed" until it
 * is saved. `isRight` holds back what is still half written. A notice says that it
 * was saved, and can undo all that was typed since the person came to the field.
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
  // Until something is typed, the field shows what the database has.
  const [typed, setTyped] = useState<{ value: Value } | null>(null);
  const value = typed ? typed.value : first;
  const firstText = JSON.stringify(first);
  /** What was sent last, and what is surely saved. */
  const sent = useRef(firstText);
  const saved = useRef(firstText);
  const newest = useRef(firstText);
  /** What was saved when the person started to type here. */
  const before = useRef<string>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const wait = useRef(0);
  const isGone = useRef(false);

  useEffect(() => {
    if (typed) return;
    sent.current = firstText;
    saved.current = firstText;
  }, [typed, firstText]);

  const sendTyped = useEffectEvent(() => {
    if (typed) send(typed.value);
  });
  const isUnsaved = useEffectEvent(
    () =>
      typed !== null &&
      JSON.stringify(typed.value) !== saved.current &&
      isRight(typed.value),
  );

  useEffect(() => {
    isGone.current = false;
    // Also when a phone goes to another app, which may never come back.
    const hide = () => document.visibilityState === "hidden" && sendTyped();
    const connect = () => wait.current > 0 && sendTyped();
    // A page that closes stops its requests, so the browser asks first. By then
    // it is usually saved.
    const close = (event: BeforeUnloadEvent) => {
      if (!isUnsaved()) return;
      sendTyped();
      event.preventDefault();
    };
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("online", connect);
    window.addEventListener("beforeunload", close);

    return () => {
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("online", connect);
      window.removeEventListener("beforeunload", close);
      isGone.current = true;
      sendTyped();
      clearTimeout(timer.current);
    };
  }, []);

  /** `old` is what the notice goes back to. Without it, there is no notice. */
  async function send(next: Value, old = before.current) {
    const text = JSON.stringify(next);
    if (text === sent.current || !isRight(next)) return;

    clearTimeout(timer.current);
    sent.current = text;
    // Without a connection, `save` never gets an answer.
    const isSaved = await save(next).catch(() => false);
    if (isSaved) saved.current = text;
    // Something newer is already on its way.
    if (sent.current !== text) return;

    if (isSaved) {
      wait.current = 0;
    } else {
      sent.current = "";
      wait.current = Math.min(wait.current * 2 || firstWait, longestWait);
      // Something newer has its own timer. After the page is gone, a late save
      // could win over what was written since.
      if (newest.current === text && !isGone.current) {
        timer.current = setTimeout(() => send(next, old), wait.current);
      }
    }
    onStatus(isSaved ? "saved" : "failed");
    if (!isSaved) hideNotice();
    else if (old !== null && old !== text) showSaved(() => undo(old));
  }

  /** Also works after the page is gone. */
  async function undo(text: string) {
    const old = JSON.parse(text) as Value;
    setTyped({ value: old });
    newest.current = text;
    before.current = null;
    clearTimeout(timer.current);
    await send(old, null);

    // While the page is open, what fails is tried again, and the page says so.
    return saved.current === text || !isGone.current;
  }

  function change(next: Value) {
    // What is still on its way counts, also when it is an undo.
    before.current ??= sent.current || saved.current;
    setTyped({ value: next });
    newest.current = JSON.stringify(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => send(next), pause);
  }

  function saveNow(next: Value = value) {
    send(next);
    before.current = null;
  }

  return { value, change, saveNow };
}
