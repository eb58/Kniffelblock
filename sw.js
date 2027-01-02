// Hält den Block für den Start ohne Netz bereit. Mit Netz kommt immer die aktuelle Fassung vom Server.
const cacheName = 'kniffelblock'
const dateien = [
  './',
  'index.html',
  'style.css',
  'farbschema.js',
  'scores.js',
  'spielebuch.js',
  'app.js',
  'favicon.svg',
  'manifest.webmanifest',
  'icons/icon-180.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'fonts/caveat.woff2',
]
const lade = async request => {
  const cache = await caches.open(cacheName)
  try {
    const antwort = await fetch(request, { cache: 'no-cache', signal: AbortSignal.timeout(5000) })
    if (antwort.ok) await cache.put(request, antwort.clone())
    return antwort
  } catch (fehler) {
    const kopie = await cache.match(request, { ignoreSearch: true })
    if (kopie) return kopie
    throw fehler
  }
}
self.addEventListener('install', event => {
  self.skipWaiting()
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(dateien.map(datei => new Request(datei, { cache: 'no-cache' })))))
})
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))
self.addEventListener('fetch', event => {
  const { request } = event
  if (request.method === 'GET' && request.url.startsWith(self.registration.scope)) event.respondWith(lade(request))
})
