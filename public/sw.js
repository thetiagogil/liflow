/*
 * Runs in the browser, beside the app. It keeps one page on the device, for
 * when there is no connection. It never keeps anything about a person.
 */
const store = "offline-1";
const page = "/offline";

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(keepOfflinePage());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(deleteOldStores().then(() => self.clients.claim()));
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const { origin, pathname } = new URL(request.url);

  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(() => caches.match(page)));
  } else if (
    origin === self.location.origin &&
    pathname.startsWith("/_next/static/")
  ) {
    // The name of these files changes with their content, so a kept one is right.
    event.respondWith(
      caches.match(request).then((kept) => kept ?? fetch(request)),
    );
  }
});

/** The page, with the styles and the font it uses. */
async function keepOfflinePage() {
  const cache = await caches.open(store);
  const answer = await fetch(page, { cache: "reload" });
  if (!answer.ok) throw new Error("The offline page did not load.");

  const html = await answer.clone().text();
  const files = html.match(/\/_next\/static\/[^"'\\]+\.(?:css|woff2)[^"'\\]*/g);
  await cache.addAll([...new Set(files)]);
  await cache.put(page, answer);
}

async function deleteOldStores() {
  const names = await caches.keys();

  await Promise.all(
    names.filter((name) => name !== store).map((name) => caches.delete(name)),
  );
}
