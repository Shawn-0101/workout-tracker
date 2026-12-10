// bump CACHE_NAME to ship an update. Only these caches are touched on update; saved workouts live in IndexedDB, which this file never clears
const CACHE_NAME = 'workout-tracker-v5';
const FLAG_CACHE = 'workout-tracker-flags'; // holds the "workout in progress" flag written by app.js
const FLAG_URL = './__workout-active';
const NOTIF_TAG = 'workout-in-progress';
const APP_SHELL = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './fx.js',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png'
];

// pre-cache the full app shell on install
self.addEventListener('install', (event) => {
  event.waitUntil(
    // cache: 'reload' skips the HTTP cache, so a new worker never stores the previous release's files
    caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL.map(u => new Request(u, { cache: 'reload' }))))
  );
  self.skipWaiting();
});

// drop old caches, take control immediately
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(names =>
      // only this app's old caches: other github.io project sites share this origin's cache storage
      Promise.all(names
        .filter(n => n.startsWith('workout-tracker-v') && n !== CACHE_NAME)
        .map(n => caches.delete(n)))
    )
  );
  self.clients.claim();
});

// cache-first for the app shell; anything else comes from the network and is cached if it loads.
// Google Fonts responses are opaque (not ok), so they are not cached: offline uses system fonts.
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;
      return fetch(event.request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
        }
        return response;
      });
    })
  );
});

// swiped away while a workout is still open: put it straight back
self.addEventListener('notificationclose', (event) => {
  const n = event.notification;
  if (n.tag !== NOTIF_TAG) return;
  event.waitUntil(
    (async () => {
      const flags = await caches.open(FLAG_CACHE);
      if (!(await flags.match(FLAG_URL))) return;
      await self.registration.showNotification(n.title, {
        tag: NOTIF_TAG, body: n.body, icon: n.icon,
        requireInteraction: true, silent: true, timestamp: n.timestamp
      });
      // the workout may have ended while we were re-showing it
      if (!(await flags.match(FLAG_URL))) {
        (await self.registration.getNotifications({ tag: NOTIF_TAG })).forEach(x => x.close());
      }
    })()
  );
});

// tap: focus the open app, or open it (it resumes on the workout by itself)
self.addEventListener('notificationclick', (event) => {
  if (event.notification.tag !== NOTIF_TAG) return;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      // same origin can hold other github.io project sites: only focus a window of this app
      const mine = list.find(c => c.url.startsWith(self.registration.scope));
      return mine ? mine.focus() : self.clients.openWindow('./');
    })
  );
});