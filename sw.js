const CACHE_NAME = 'alwalaa-pwa-v3';
const AUDIO_CACHE = 'alwalaa-audio-v1';
const MUSHAF_CACHE = 'alwalaa-mushaf-v1';

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './logo.png',
  './splash.png',
  './outro.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(CORE_ASSETS.map((url) => cache.add(url)))
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((key) => {
          if (![CACHE_NAME, AUDIO_CACHE, MUSHAF_CACHE].includes(key)) {
            return caches.delete(key);
          }
        })
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  if (req.destination === 'audio' || url.pathname.endsWith('.mp3') || url.pathname.endsWith('.m4a')) {
    event.respondWith(
      caches.open(AUDIO_CACHE).then(async (cache) => {
        const cached = await cache.match(req, { ignoreSearch: true });
        if (cached) return cached;

        try {
          const networkRes = await fetch(req);
          if (networkRes && networkRes.status === 200) {
            cache.put(req, networkRes.clone());
          }
          return networkRes;
        } catch (err) {
          return cached || new Response('Offline Audio Unavailable', { status: 503 });
        }
      })
    );
    return;
  }

  if (
    url.hostname.includes('alquran.cloud') ||
    url.hostname.includes('everyayah.com') ||
    url.pathname.includes('quran') ||
    url.pathname.includes('mushaf') ||
    url.pathname.endsWith('.json') ||
    req.destination === 'image'
  ) {
    event.respondWith(
      caches.open(MUSHAF_CACHE).then(async (cache) => {
        const cached = await cache.match(req);
        if (cached) return cached;

        try {
          const networkRes = await fetch(req);
          if (networkRes && networkRes.status === 200) {
            cache.put(req, networkRes.clone());
          }
          return networkRes;
        } catch (err) {
          return cached || new Response('', { status: 404 });
        }
      })
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req)
        .then((networkRes) => {
          if (networkRes && networkRes.status === 200) {
            const clone = networkRes.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
          }
          return networkRes;
        })
        .catch(() => caches.match('./index.html'));
    })
  );
});
