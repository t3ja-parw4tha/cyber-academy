/* Cache-first for app-owned files (offline lessons); network for everything else. Bump VERSION on each deploy. */
const VERSION = 'ca-2026-11-28-10';
const CORE = ['./', './index.html', './manifest.json', './app/css/app.css', './app/js/store.js', './app/js/visuals.js', './app/js/assess.js', './app/js/app.js',
  './content/curriculum.json', './content/videos.json', './content/resources.json', './content/library.json', './content/interview.json', './labs/labs.json', './projects/projects.json',
  './content/lessons/w01/w01-d1.json', './content/lessons/w01/w01-d2.json', './content/lessons/w01/w01-d3.json', './content/lessons/w01/w01-d4.json', './content/lessons/w01/w01-d5.json', './content/lessons/w01/w01-d6.json', './content/lessons/w07/w07-b1.json',
  './content/lessons/w02/w02-d1.json', './content/lessons/w02/w02-d2.json', './content/lessons/w02/w02-d3.json', './content/lessons/w02/w02-d4.json', './content/lessons/w02/w02-d5.json', './content/lessons/w02/w02-d6.json',
  './content/lessons/w03/w03-d1.json', './content/lessons/w03/w03-d2.json', './content/lessons/w03/w03-d3.json', './content/lessons/w03/w03-d4.json', './content/lessons/w03/w03-d5.json', './content/lessons/w03/w03-d6.json',
  './content/lessons/w04/w04-d1.json', './content/lessons/w04/w04-d2.json', './content/lessons/w04/w04-d3.json', './content/lessons/w04/w04-d4.json', './content/lessons/w04/w04-d5.json', './content/lessons/w04/w04-d6.json', './content/lessons/w05/w05-d1.json', './content/lessons/w05/w05-d2.json', './content/lessons/w05/w05-d3.json', './content/lessons/w05/w05-d4.json', './content/lessons/w05/w05-d5.json', './content/lessons/w05/w05-d6.json', './content/lessons/w06/w06-d1.json', './content/lessons/w06/w06-d2.json', './content/lessons/w06/w06-d3.json', './content/lessons/w06/w06-d4.json', './content/lessons/w06/w06-d5.json', './content/lessons/w06/w06-d6.json',
  './labs/datasets/soc-sample.csv', './labs/datasets/soc-week1-extended.csv', './labs/datasets/endpoint-week2.csv', './labs/datasets/aws-week3.json', './labs/datasets/gcp-week4.json', './labs/datasets/identity-week5.json', './labs/datasets/pam-week6.json', './labs/datasets/SOC-LAB.md', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // JSON content: network-first so new lessons appear, cache fallback offline
  if (u.pathname.endsWith('.json')) { e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(VERSION).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request))); return; }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { if (res.ok) { const c = res.clone(); caches.open(VERSION).then(x => x.put(e.request, c)); } return res; })));
});
