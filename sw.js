/* 数脉 V2.1 Service Worker — 自动生成于构建期 */
const CACHE_VERSION = "shumai-v2.1-20261204045623";
const STATIC_CACHE = CACHE_VERSION + '-static';
const PRECACHE_URLS = [
  "./",
  "./assets/KaTeX_AMS-Regular-BQhdFMY1.woff2",
  "./assets/KaTeX_Caligraphic-Bold-Dq_IR9rO.woff2",
  "./assets/KaTeX_Caligraphic-Regular-Di6jR-x-.woff2",
  "./assets/KaTeX_Fraktur-Bold-CL6g_b3V.woff2",
  "./assets/KaTeX_Fraktur-Regular-CTYiF6lA.woff2",
  "./assets/KaTeX_Main-Bold-Cx986IdX.woff2",
  "./assets/KaTeX_Main-BoldItalic-DxDJ3AOS.woff2",
  "./assets/KaTeX_Main-Italic-NWA7e6Wa.woff2",
  "./assets/KaTeX_Main-Regular-B22Nviop.woff2",
  "./assets/KaTeX_Math-BoldItalic-CZnvNsCZ.woff2",
  "./assets/KaTeX_Math-Italic-t53AETM-.woff2",
  "./assets/KaTeX_SansSerif-Bold-D1sUS0GD.woff2",
  "./assets/KaTeX_SansSerif-Italic-C3H0VqGB.woff2",
  "./assets/KaTeX_SansSerif-Regular-DDBCnlJ7.woff2",
  "./assets/KaTeX_Script-Regular-D3wIWfF6.woff2",
  "./assets/KaTeX_Size1-Regular-mCD8mA8B.woff2",
  "./assets/KaTeX_Size2-Regular-Dy4dx90m.woff2",
  "./assets/KaTeX_Size3-Regular-gV2CO0n9.woff2",
  "./assets/KaTeX_Size4-Regular-Dl5lxZxV.woff2",
  "./assets/KaTeX_Typewriter-Regular-CO6r4hn1.woff2",
  "./assets/boost-data-BGYJ-5qv.js",
  "./assets/curriculum-base-ByVkUm_2.js",
  "./assets/curriculum-xb-Dkp8PE3q.js",
  "./assets/elite-bank-DXx6KlZc.js",
  "./assets/index-CNyzC_TX.css",
  "./assets/index-DsSrIsO3.js",
  "./assets/katex-1QG3MnD2.js",
  "./assets/katex-CNS2NqoS.css",
  "./assets/vendor-Bn90eOfv.js",
  "./assets/vocab-bank-DqXkfLqy.js",
  "./icons/favicon.svg",
  "./icons/icon-180.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-192.png",
  "./icons/icon-maskable-512.png",
  "./index.html",
  "./install.html",
  "./install/install-qr.svg",
  "./install/shumai-211-ipad.mobileconfig",
  "./manifest.webmanifest"
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then(async (cache) => {
      await cache.addAll(PRECACHE_URLS);
      await self.skipWaiting();
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== STATIC_CACHE)
          .map((oldKey) => caches.delete(oldKey))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  if (event.data && event.data.type === 'GET_SW_INFO' && event.ports && event.ports[0]) {
    event.ports[0].postMessage({
      version: CACHE_VERSION,
      precacheCount: PRECACHE_URLS.length,
    });
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Rewrite Apple .mobileconfig MIME to application/x-apple-aspen-config so iPadOS/iOS Safari
  // triggers the native configuration profile dialog instead of GitHub Pages' application/octet-stream.
  if (url.pathname.endsWith('.mobileconfig')) {
    event.respondWith(
      (async () => {
        try {
          const cached = await caches.match('./install/shumai-211-ipad.mobileconfig');
          const source = cached || (await fetch(request, { cache: 'no-store' }));
          if (!source || !source.ok) {
            return source || fetch(request);
          }
          const body = await source.arrayBuffer();
          const filename = url.pathname.split('/').pop() || 'shumai-211-ipad.mobileconfig';
          return new Response(body, {
            status: 200,
            statusText: 'OK',
            headers: {
              'Content-Type': 'application/x-apple-aspen-config',
              'Content-Disposition': 'attachment; filename="' + filename + '"',
              'Cache-Control': 'no-store',
            },
          });
        } catch {
          return fetch(request);
        }
      })()
    );
    return;
  }

  // Dedicated HTML navigation for install.html -> keep strictly separate from index.html cache!
  if (url.pathname.endsWith('/install.html')) {
    event.respondWith(
      fetch(request)
        .then((networkRes) => {
          const ct = networkRes.headers.get('content-type') || '';
          if (networkRes && networkRes.ok && ct.includes('text/html')) {
            const copy = networkRes.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put('./install.html', copy));
          }
          return networkRes;
        })
        .catch(async () => {
          const cached = await caches.match('./install.html');
          return cached || caches.match('./index.html') || new Response('离线缓存加载失败，请联网刷新一次。', {
            status: 503,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' },
          });
        })
    );
    return;
  }

  // Main app HTML navigation -> Network-First with offline fallback to cached index.html
  const isHtmlNav =
    (request.mode === 'navigate' && !/\.[a-z0-9]+$/i.test(url.pathname)) ||
    url.pathname.endsWith('/') ||
    url.pathname.endsWith('/index.html');

  if (isHtmlNav) {
    event.respondWith(
      fetch(request)
        .then((networkRes) => {
          const ct = networkRes.headers.get('content-type') || '';
          if (networkRes && networkRes.ok && ct.includes('text/html')) {
            const copy = networkRes.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put('./index.html', copy));
          }
          return networkRes;
        })
        .catch(async () => {
          const cached = await caches.match('./index.html');
          if (cached) return cached;
          const rootCached = await caches.match('./');
          return rootCached || new Response('离线缓存加载失败，请联网刷新一次。', {
            status: 503,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' },
          });
        })
    );
    return;
  }

  // Static assets (JS, CSS, WOFF2, PNG, SVG, manifest) -> Cache-First with network backfill
  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((networkRes) => {
        if (networkRes && networkRes.ok) {
          const copy = networkRes.clone();
          caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy));
        }
        return networkRes;
      });
    })
  );
});
