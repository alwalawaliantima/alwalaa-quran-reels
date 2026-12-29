const CACHE_VERSION = "alwalaa-reels-pro-v3.0";
const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.json"
];
 
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then(async (cache) => {
      await Promise.allSettled(
        APP_SHELL.map((url) => cache.add(url).catch(() => null))
      );
      // Optional logo cache if present
      await cache.add("./logo.png").catch(() => null);
