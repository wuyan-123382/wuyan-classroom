/* 吴言课堂手机离线版 Service Worker */
const CACHE = 'wuyan-classroom-1796503019650';
const INDEX_URL = new URL('index.html', self.location.href).href;

self.addEventListener('install', event => {
  event.waitUntil(
    fetch('precache-manifest.json')
      .then(response => response.json())
      .then(files => caches.open(CACHE).then(cache => cache.addAll(files)))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') {
    return;
  }
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(
      caches.match(INDEX_URL).then(cached => cached || fetch(request).catch(() => caches.match(INDEX_URL)))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) {
        return cached;
      }
      return fetch(request).then(response => {
        if (response && response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE).then(cache => cache.put(request, copy));
        }
        return response;
      });
    })
  );
});
