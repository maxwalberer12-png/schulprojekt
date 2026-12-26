/* eslint-disable no-restricted-globals */
// Schlanker Service Worker ausschließlich für unveränderliche, statische Same-Origin-Assets.
// NIEMALS API-Antworten, Auth-Endpunkte, Konto-/Login-Seiten oder HTML-Dokumente cachen!

const CACHE_NAME = 'atelier-static-v1'
const STATIC_ASSET_PREFIXES = ['/fonts/', '/site/fonts/', '/illustrations/']
const FORBIDDEN_PREFIXES = [
  '/api/',
  '/auth/',
  '/konto',
  '/login',
  '/dashboard',
  '/registrieren',
  '/passwort-vergessen',
]

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting())
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  )
})

function isCacheableStaticRequest(request) {
  if (request.method !== 'GET') return false
  if (request.mode === 'navigate') return false

  const acceptHeader = request.headers.get('accept') || ''
  if (acceptHeader.includes('text/html')) return false

  let url
  try {
    url = new URL(request.url)
  } catch {
    return false
  }

  if (url.origin !== self.location.origin) return false

  const pathname = url.pathname
  if (FORBIDDEN_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    return false
  }

  return STATIC_ASSET_PREFIXES.some((prefix) => pathname.startsWith(prefix))
}

function isCacheableResponse(response) {
  if (!response || !response.ok || response.type !== 'basic') return false
  const cacheControl = (response.headers.get('cache-control') || '').toLowerCase()
  if (cacheControl.includes('no-store') || cacheControl.includes('private')) {
    return false
  }
  return true
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (!isCacheableStaticRequest(request)) {
    return
  }

  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(request)
      if (cached) {
        return cached
      }

      const response = await fetch(request)
      if (isCacheableResponse(response)) {
        try {
          await cache.put(request, response.clone())
        } catch {
          // Quota oder privater Browsermodus – Antwort trotzdem direkt zurückgeben.
        }
      }
      return response
    })
  )
})
