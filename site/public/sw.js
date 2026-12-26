const SCOPE = new URL(self.registration.scope);
const PREFIX = `astrava-pwa:${SCOPE.pathname}:`;
const CACHE = PREFIX + '5.4.0-collector';
const root = new URL('./',SCOPE).href;
const home = new URL('index.html',SCOPE).href;
const snapshot = new URL('data.json',SCOPE).href;
const publicAssets = new URL('assets/',SCOPE).pathname;
const essentials = [
  'index.html','data.json','manifest.webmanifest','assets/astrava-mark.svg',
  'assets/pwa/icon-192.png','assets/pwa/icon-512.png',
  'assets/vendor/fonts.css','assets/vendor/html2canvas-1.4.1.min.js',
  'assets/art/astrava-celestial-terrace.webp','assets/art/astrava-celestial-palace.webp',
].map(file => new Request(new URL(file,SCOPE),{cache:'reload'}));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(essentials);
    const data = await cache.match(snapshot);
    if (!(data?.headers.get('content-type') || '').includes('json')) {
      throw new Error('The public collection is unavailable');
    }
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

async function fromNetwork(request,key) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request, {cache:'no-store'});
    if (response.ok && response.type === 'basic' &&
        (key !== snapshot || (response.headers.get('content-type') || '').includes('json'))) {
      try { await cache.put(key,response.clone()); } catch { /* Network response remains available even with a full cache. */ }
      return response;
    }
    return await cache.match(key) || response;
  } catch {
    return await cache.match(key) || Response.error();
  }
}

async function staticAsset(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  try {
    const response = await fetch(request, {cache:'no-store'});
    if (response.ok && response.type === 'basic') {
      try { await cache.put(request,response.clone()); } catch {}
    }
    return response;
  } catch { return Response.error(); }
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('range')) return;
  const url = new URL(request.url);
  if (url.origin !== SCOPE.origin || !url.pathname.startsWith(SCOPE.pathname)) return;
  const key = url.origin + url.pathname;
  if (request.mode === 'navigate' && (key === root || key === home)) {
    event.respondWith(fromNetwork(request, home));
  } else if (key === snapshot) {
    event.respondWith(fromNetwork(request, snapshot));
  } else if (url.pathname.startsWith(publicAssets) && !url.search) {
    event.respondWith(staticAsset(request));
  }
});
