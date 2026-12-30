"use client";

import { useEffect } from "react";

/** Starts public/sw.js. Not while developing, when the files always change. */
export function OfflineWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    // Some private windows don't have it. The app works without it.
    navigator.serviceWorker?.register("/sw.js").catch(() => {});
  }, []);

  return null;
}
