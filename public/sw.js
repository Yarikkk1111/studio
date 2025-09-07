
const CACHE_NAME = 'carplusaudit-cache-v1';
const CACHE_URLS = [
  '/',
  '/manifest.json',
  '/favicon.ico',
  // Add other critical assets here, they will be auto-populated by the build process
  // e.g., /_next/static/css/....css, /_next/static/chunks/....js
];

self.addEventListener('install', (event) => {
  console.log('Service Worker: Installing...');
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('Service Worker: Caching app shell');
      return cache.addAll(CACHE_URLS);
    }).catch(error => {
      console.error('Service Worker: Caching failed', error);
    })
  );
});

self.addEventListener('activate', (event) => {
  console.log('Service Worker: Activating...');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Service Worker: Clearing old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  return self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  // We only want to cache GET requests
  if (event.request.method !== 'GET') {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((response) => {
      if (response) {
        // Return the cached response if it exists
        return response;
      }

      // If not in cache, fetch from the network
      return fetch(event.request).then((networkResponse) => {
        // Clone the response because it's a stream and can only be consumed once
        const responseToCache = networkResponse.clone();
        
        caches.open(CACHE_NAME).then((cache) => {
            // Don't cache opaque responses (e.g. from a CDN without CORS)
            if(responseToCache.type !== 'opaque') {
                cache.put(event.request, responseToCache);
            }
        });

        return networkResponse;
      }).catch(error => {
        console.error('Service Worker: Fetch failed', error);
        // You could return a custom offline page here if needed
      });
    })
  );
});

// Listener for Background Sync
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-new-reports') {
    console.log('Service Worker: Background sync triggered for new reports.');
    // Here you would add logic to sync data with a server
    // event.waitUntil(syncNewReports());
  }
});

// Listener for Periodic Background Sync
self.addEventListener('periodicsync', (event) => {
    if (event.tag === 'update-app-content') {
        console.log('Service Worker: Periodic sync triggered to update content.');
        // Here you would add logic to pre-fetch new content
        // event.waitUntil(updateContent());
    }
});


// Listener for Push Notifications
self.addEventListener('push', (event) => {
    const data = event.data ? event.data.json() : {};
    const title = data.title || 'CarPlusAudit';
    const options = {
        body: data.body || 'Новое уведомление',
        icon: '/icons/icon-192x192.png',
        badge: '/icons/icon-96x96.png'
    };
    event.waitUntil(self.registration.showNotification(title, options));
});

