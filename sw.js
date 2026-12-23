// Offline-Speicher. Nach Änderungen an Dateien die Versionsnummer erhöhen.
const VERSION = 'azulejo-2';
const DATEIEN = ['./', 'index.html', 'styles.css', 'app.js', 'kacheln.js', 'texte.js', 'woerterbuch.js',
  'jspdf.umd.min.js', 'pdf-schriften.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png',
  'alegreya-latin-400-normal.woff2', 'alegreya-latin-700-normal.woff2', 'alegreya-latin-400-italic.woff2',
  'alegreya-sans-latin-400-normal.woff2', 'alegreya-sans-latin-700-normal.woff2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(DATEIEN.map(d => new Request(d, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('azulejo-') && n !== VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
