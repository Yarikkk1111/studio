
'use strict';

const CACHE_NAME = 'carplusaudit-cache-v1';
const CACHE_URLS = [
  '/',
  '/new-inspection',
  '/settings',
  '/favicon.ico',
  '/manifest.json'
];

self.addEventListener('install', (event) => {
  console.log('[Service Worker] Install');
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[Service Worker] Caching app shell');
      return cache.addAll(CACHE_URLS);
    })
  );
});

self.addEventListener('activate', (event) => {
  console.log('[Service Worker] Activate');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('[Service Worker] Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  return self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') {
    return;
  }

  // For navigation requests, use a network-first strategy
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() => {
        return caches.match('/');
      })
    );
    return;
  }
  
  // For all other requests, use a cache-first strategy
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request).then((fetchResponse) => {
        // Cache the new resource
        return caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, fetchResponse.clone());
          return fetchResponse;
        });
      });
    }).catch(() => {
      // If both cache and network fail, we can provide a fallback.
      // For this app, we'll just let the browser handle the error.
    })
  );
});


// Placeholder for background sync
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-new-reports') {
    console.log('[Service Worker] Firing sync event for new reports');
    event.waitUntil(
      // Implement data synchronization here
      Promise.resolve()
    );
  }
});

// Placeholder for push notifications
self.addEventListener('push', (event) => {
  console.log('[Service Worker] Push Received.');
  const pushData = event.data ? event.data.text() : 'No payload';

  const title = 'CarPlusAudit';
  const options = {
    body: pushData,
    icon: '/icons/icon-192x192.png',
    badge: '/icons/icon-96x96.png'
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

