// Hält alle Dateien einer Fassung gemeinsam bereit, damit nie alte und neue gemischt werden.
// Nach jeder Änderung an einer der Dateien nennt sw.test.js die neue Version.
const version = '063010e9ed'
const cacheName = 'kniffelblock-' + version
const dateien = [
  './',
  'index.html',
  'style.css',
  'bauhaus.css',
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
  'fonts/jost.woff2',
]
// Die Version in der Adresse umgeht Zwischenspeicher, die noch die alte Datei haben.
const ladeFassung = async () => {
  const antworten = await Promise.all(dateien.map(datei => fetch(datei + '?v=' + version, { cache: 'no-cache' })))
  if (!antworten.every(antwort => antwort.ok)) throw new Error('Fassung unvollständig')
  const cache = await caches.open(cacheName)
  await Promise.all(dateien.map((datei, i) => cache.put(datei, antworten[i])))
}
const räumeAuf = async () => {
  const namen = await caches.keys()
  await Promise.all(namen.filter(name => /^kniffelblock(-|$)/.test(name) && name !== cacheName).map(name => caches.delete(name)))
  await self.clients.claim()
}
const antworte = async request => {
  const cache = await caches.open(cacheName)
  return (await cache.match(request, { ignoreSearch: true })) ?? fetch(request)
}
self.addEventListener('install', event => {
  self.skipWaiting()
  event.waitUntil(ladeFassung())
})
self.addEventListener('activate', event => event.waitUntil(räumeAuf()))
self.addEventListener('fetch', event => {
  const { request } = event
  if (request.method === 'GET' && request.url.startsWith(self.registration.scope)) event.respondWith(antworte(request))
})
