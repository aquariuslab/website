// aquarius computer: offline-first service worker.
//
// `npm run build` rewrites the two marked lines below with the exact list of every file in
// dist/client (HTML shell, JS chunks, CSS, WASM, Linux 6.5.12 runtime image, /visualizer/*)
// and a content hash of that list, so each deploy installs into its own cache.
// Install precaches the whole list atomically: once this worker is active, the computer,
// terminals, Pass H / softerspace runtime, colony suite, and visualizer all load with the
// network severed.

const PRECACHE_VERSION = 'dev'; /*__AQ_PRECACHE_VERSION__*/
const PRECACHE_URLS = ['/', '/manifest.webmanifest']; /*__AQ_PRECACHE_MANIFEST__*/

const CACHE_PREFIX = 'aquarius-computer-';
const CACHE_NAME = `${CACHE_PREFIX}${PRECACHE_VERSION}`;
const NAVIGATION_TIMEOUT_MS = 4000;

// Live network routes are never cached: sign-in, httpc egress, wisp relay.
const NETWORK_ONLY_PREFIXES = ['/api/', '/wisp', '/httpc-shell', '/signin', '/signout', '/auth'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        cache.addAll(PRECACHE_URLS.map((url) => new Request(url, { cache: 'reload' })))
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'aq-sw-status') {
    event.source?.postMessage({
      type: 'aq-sw-status',
      version: PRECACHE_VERSION,
      files: PRECACHE_URLS.length,
    });
  }
});

/** Shell document for a navigation: '/visualizer/...' → '/visualizer/', everything else → '/'. */
function shellPathFor(url) {
  return url.pathname.startsWith('/visualizer') ? '/visualizer/' : '/';
}

function fetchWithTimeout(request, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('navigation timeout')), ms);
    fetch(request).then(
      (res) => {
        clearTimeout(timer);
        resolve(res);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

async function handleNavigation(request, url) {
  const cache = await caches.open(CACHE_NAME);
  const shellPath = shellPathFor(url);
  try {
    const res = await fetchWithTimeout(request, NAVIGATION_TIMEOUT_MS);
    if (res && res.ok && !res.redirected && (url.pathname === '/' || url.pathname === '/visualizer/')) {
      cache.put(shellPath, res.clone()).catch(() => undefined);
    }
    return res;
  } catch {
    const cached =
      (await cache.match(url.pathname, { ignoreSearch: true })) ||
      (await cache.match(shellPath, { ignoreSearch: true }));
    return cached || new Response('offline', { status: 503, headers: { 'content-type': 'text/plain' } });
  }
}

async function handleAsset(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request, { ignoreSearch: true });
  if (cached) return cached;
  const res = await fetch(request);
  if (res && res.ok && res.type === 'basic') {
    cache.put(request, res.clone()).catch(() => undefined);
  }
  return res;
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (NETWORK_ONLY_PREFIXES.some((prefix) => url.pathname.startsWith(prefix))) return;

  if (request.mode === 'navigate') {
    event.respondWith(handleNavigation(request, url));
    return;
  }

  event.respondWith(handleAsset(request));
});
