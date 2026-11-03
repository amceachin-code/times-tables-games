/*
 * The off switch for the old offline copy (plans/89-hearthandwit-move.md).
 *
 * The app at www.andrew-mceachin.com/times-tables-games/ kept a copy of
 * itself in Cache Storage through a service worker at this address. A
 * browser holding that copy shows the old app from the cache and never sees
 * a redirect, so this file replaces the worker instead: the browser fetches
 * sw.js on each visit, finds it changed, and installs this one, which takes
 * over at once, deletes the app's caches, reloads its open tabs so they get
 * the page beside this file (which carries the progress to the new
 * address), and unregisters itself. It answers no fetch, so every request
 * goes to the network as if there were no worker.
 */
"use strict";

const PREFIX = "ttg-offline-";   // the old worker's caches; nothing else of the site's is touched

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(leave());
});

async function leave() {
  for (const name of await caches.keys()) {
    if (name.startsWith(PREFIX)) await caches.delete(name);
  }
  await self.clients.claim();
  const tabs = await self.clients.matchAll({ type: "window" });
  await self.registration.unregister();
  for (const tab of tabs) {
    try { await tab.navigate(tab.url); } catch { /* a tab that cannot be reloaded loads the page on its next visit */ }
  }
}
