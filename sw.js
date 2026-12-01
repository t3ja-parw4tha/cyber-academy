/* Shell and other same-origin GETs are network-first while online, cache when offline. Bump VERSION on each deploy. */
const VERSION = 'ca-2026-11-28-17';
const CORE = ['./', './index.html', './manifest.json', './app/css/app.css', './app/js/store.js', './app/js/visuals.js', './app/js/assess.js', './app/js/app.js',
  './content/curriculum.json', './content/videos.json', './content/resources.json', './content/library.json', './content/interview.json', './labs/labs.json', './projects/projects.json',
  './content/lessons/w01/w01-d1.json', './content/lessons/w01/w01-d2.json', './content/lessons/w01/w01-d3.json', './content/lessons/w01/w01-d4.json', './content/lessons/w01/w01-d5.json', './content/lessons/w01/w01-d6.json', './content/lessons/w07/w07-b1.json', './content/lessons/w07/w07-d1.json', './content/lessons/w07/w07-d2.json', './content/lessons/w07/w07-d3.json', './content/lessons/w07/w07-d4.json', './content/lessons/w07/w07-d5.json', './content/lessons/w07/w07-d6.json', './content/lessons/w08/w08-d1.json', './content/lessons/w08/w08-d2.json', './content/lessons/w08/w08-d3.json', './content/lessons/w08/w08-d4.json', './content/lessons/w08/w08-d5.json', './content/lessons/w08/w08-d6.json', './content/lessons/w09/w09-d1.json', './content/lessons/w09/w09-d2.json', './content/lessons/w09/w09-d3.json', './content/lessons/w09/w09-d4.json', './content/lessons/w09/w09-d5.json', './content/lessons/w09/w09-d6.json', './content/lessons/w10/w10-d1.json', './content/lessons/w10/w10-d2.json', './content/lessons/w10/w10-d3.json', './content/lessons/w10/w10-d4.json', './content/lessons/w10/w10-d5.json', './content/lessons/w10/w10-d6.json',
  './content/lessons/w02/w02-d1.json', './content/lessons/w02/w02-d2.json', './content/lessons/w02/w02-d3.json', './content/lessons/w02/w02-d4.json', './content/lessons/w02/w02-d5.json', './content/lessons/w02/w02-d6.json',
  './content/lessons/w03/w03-d1.json', './content/lessons/w03/w03-d2.json', './content/lessons/w03/w03-d3.json', './content/lessons/w03/w03-d4.json', './content/lessons/w03/w03-d5.json', './content/lessons/w03/w03-d6.json',
  './content/lessons/w04/w04-d1.json', './content/lessons/w04/w04-d2.json', './content/lessons/w04/w04-d3.json', './content/lessons/w04/w04-d4.json', './content/lessons/w04/w04-d5.json', './content/lessons/w04/w04-d6.json', './content/lessons/w05/w05-d1.json', './content/lessons/w05/w05-d2.json', './content/lessons/w05/w05-d3.json', './content/lessons/w05/w05-d4.json', './content/lessons/w05/w05-d5.json', './content/lessons/w05/w05-d6.json', './content/lessons/w06/w06-d1.json', './content/lessons/w06/w06-d2.json', './content/lessons/w06/w06-d3.json', './content/lessons/w06/w06-d4.json', './content/lessons/w06/w06-d5.json', './content/lessons/w06/w06-d6.json',
  './labs/datasets/soc-sample.csv', './labs/datasets/soc-week1-extended.csv', './labs/datasets/endpoint-week2.csv', './labs/datasets/aws-week3.json', './labs/datasets/gcp-week4.json', './labs/datasets/identity-week5.json', './labs/datasets/pam-week6.json', './labs/datasets/network-week7.json', './labs/datasets/vuln-week8.json', './labs/datasets/grc-week9.json', './labs/datasets/data-week10.json', './labs/datasets/SOC-LAB.md', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png', './favicon.ico'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('message', e => {
  if (e.data === 'version' && e.ports && e.ports[0]) e.ports[0].postMessage(VERSION);
});
function isShell(request, url) {
  if (request.mode === 'navigate') return true;
  const p = url.pathname;
  return p.endsWith('/index.html') || p.endsWith('/app/js/app.js') || p.endsWith('/app/js/store.js') || p.endsWith('/app/js/visuals.js') || p.endsWith('/app/js/assess.js') || p.endsWith('/app/css/app.css');
}
async function networkFirst(request) {
  const cache = await caches.open(VERSION);
  const hit = await cache.match(request);
  // Offline: answer from cache only. A failed fetch() is logged by the browser even when caught.
  if (self.navigator.onLine === false) return hit || new Response('', { status: 504, statusText: 'offline' });
  try {
    const res = await fetch(request);
    if (res && res.ok) { try { await cache.put(request, res.clone()); } catch (err) { /* some navigations cannot be stored */ } }
    return res;
  } catch (err) {
    return hit || new Response('', { status: 504, statusText: 'offline' });
  }
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // Navigations, index.html, and app JS/CSS are network-first while online so a deploy replaces the installed copy. Other same-origin files use the same path, and both fall back to cache offline.
  if (isShell(e.request, u)) { e.respondWith(networkFirst(e.request)); return; }
  e.respondWith(networkFirst(e.request));
});
