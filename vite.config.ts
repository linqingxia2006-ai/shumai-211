import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

const BASE_PATH = '/shumai-211/';
const BUILD_VERSION = `shumai-v2.1-${new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0, 14)}`;

/**
 * 1) Strip legacy .woff and .ttf fallbacks from KaTeX CSS so only modern .woff2
 *    fonts are emitted and precached (iPad Safari 12+ & Android Chrome 36+ all
 *    support WOFF2 natively; keeps offline SW precache lean and zero missing glyphs).
 */
function katexWoff2OnlyPlugin(): Plugin {
  return {
    name: 'katex-woff2-only',
    enforce: 'pre',
    transform(code, id) {
      if (id.includes('katex') && id.endsWith('.css')) {
        // Keep only woff2 url(...) entries in @font-face src declarations
        const transformed = code.replace(
          /src:\s*([^;}]+)([;}])/g,
          (_match, srcList: string, ending: string) => {
            const woff2Match = srcList.match(/url\([^)]*\.woff2[^)]*\)\s*format\(["']woff2["']\)/);
            if (woff2Match) {
              return `src:${woff2Match[0]}${ending}`;
            }
            return _match;
          },
        );
        return { code: transformed, map: null };
      }
      return null;
    },
  };
}

/**
 * 2) Automatically emit dist/sw.js with build version and precache list covering
 *    all built JS, CSS, WOFF2 fonts, icons, manifest, and index.html.
 *    HTML navigations use Network-First; static assets use Cache-First.
 */
function shumaiServiceWorkerPlugin(): Plugin {
  return {
    name: 'shumai-sw-generator',
    apply: 'build',
    closeBundle() {
      const distDir = path.resolve(__dirname, 'dist');
      if (!fs.existsSync(distDir)) return;

      const precachePaths = new Set<string>([
        './',
        './index.html',
        './install.html',
        './manifest.webmanifest',
      ]);

      const walk = (dir: string, relPrefix = '') => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          const full = path.join(dir, entry.name);
          const rel = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
          if (entry.isDirectory()) {
            walk(full, rel);
          } else if (
            /\.(js|css|woff2|png|svg|webmanifest|mobileconfig)$/i.test(entry.name) &&
            entry.name !== 'sw.js'
          ) {
            precachePaths.add(`./${rel}`);
          }
        }
      };

      walk(distDir);

      const precacheArray = Array.from(precachePaths).sort();
      const swSource = `/* 数脉 V2.1 Service Worker — 自动生成于构建期 */
const CACHE_VERSION = ${JSON.stringify(BUILD_VERSION)};
const STATIC_CACHE = CACHE_VERSION + '-static';
const PRECACHE_URLS = ${JSON.stringify(precacheArray, null, 2)};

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
    (request.mode === 'navigate' && !/\\.[a-z0-9]+$/i.test(url.pathname)) ||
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
`;

      fs.writeFileSync(path.join(distDir, 'sw.js'), swSource, 'utf-8');
      // Also write a tiny .nojekyll so GitHub Pages never ignores anything
      fs.writeFileSync(path.join(distDir, '.nojekyll'), '', 'utf-8');
    },
  };
}

export default defineConfig({
  base: BASE_PATH,
  define: {
    __APP_BUILD_VERSION__: JSON.stringify(BUILD_VERSION),
  },
  plugins: [katexWoff2OnlyPlugin(), react(), shumaiServiceWorkerPlugin()],
  build: {
    target: 'es2020',
    assetsInlineLimit: 0, // Keep woff2/png as separate cacheable files
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/katex')) return 'katex';
          if (
            id.includes('node_modules/react') ||
            id.includes('node_modules/scheduler') ||
            id.includes('node_modules/lucide-react')
          ) {
            return 'vendor';
          }
          if (id.includes('/src/data/vocab/')) return 'vocab-bank';
          if (id.includes('/src/data/elite') || id.includes('/src/data/provincialElite')) {
            return 'elite-bank';
          }
          if (id.includes('/src/data/') && id.includes('BoostData')) return 'boost-data';
          if (id.includes('/src/data/') && id.includes('XbUnits')) return 'curriculum-xb';
          if (id.includes('/src/data/')) return 'curriculum-base';
          return undefined;
        },
      },
    },
  },
});
