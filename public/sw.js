const CACHE_NAME = 'pubg-arena-v1'

self.addEventListener('install', (event) => {
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(clients.claim())
})

self.addEventListener('fetch', (event) => {
  // Network-first strategy for all requests (always show latest site content)
  event.respondWith(
    fetch(event.request)
      .catch(() => caches.match(event.request))
  )
})
