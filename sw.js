const CACHE_NAME = 'xingyu-v1';
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './script.js',
  './lives.js',
  './actions.js',
  './jobs.js',
  './manifest.json'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS);
    }).catch(() => Promise.resolve())
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)));
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  e.respondWith(
    fetch(e.request).catch(() => {
      return caches.match(e.request).then((res) => {
        return res || new Response('离线中，请检查网络', { status: 503 });
      });
    })
  );
});
