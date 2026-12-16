/* Aprenem amb jocs 3r · permet fer servir el portal sense connexió un cop publicat a internet.
   Quan s'afegeix un fitxer nou, cal posar-lo a la llista. */
importScripts('comu/js/versio.js');
const CACHE = 'aprenem-3r-' + self.VERSIO.numero;
const FILES = [
  './', './index.html', './privacitat.html', './manifest.webmanifest',
  './img/icona.svg', './img/icona-180.png', './img/icona-192.png', './img/icona-512.png',
  './comu/css/estils.css',
  './comu/js/versio.js', './comu/js/nucli.js', './comu/js/cataleg.js', './comu/js/combina.js', './comu/js/final.js',
  './comu/js/nuvol-config.js', './comu/js/nuvol.js', './comu/js/portal.js', './comu/js/materia.js', './comu/js/pares.js',
  './matematiques/index.html',
  './matematiques/taules/index.html', './matematiques/taules/taules.js', './matematiques/taules/visuals.js',
  './matematiques/taules/jocs.js', './matematiques/taules/taula.js', './matematiques/taules/eines.js',
  './matematiques/taules/app.js', './matematiques/taules/pares.js',
  './matematiques/hora/index.html', './matematiques/hora/rellotge.js', './matematiques/hora/hora.js', './matematiques/hora/nivells.js',
  './matematiques/hora/eines.js', './matematiques/hora/jocs.js', './matematiques/hora/app.js', './matematiques/hora/pares.js',
  './catala/index.html',
  './catala/nom/index.html', './catala/nom/nom.css', './catala/nom/paraules.js', './catala/nom/nom.js',
  './catala/nom/entendre.js', './catala/nom/jocs.js', './catala/nom/pares.js'
];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('aprenem-3r-') && k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).origin !== location.origin) return; // el núvol (Firebase) va directe, sense memòria cau
  // primer la xarxa (per rebre les actualitzacions) i, si no n'hi ha, la memòria;
  // només desem les respostes bones (així una pàgina d'error no substitueix la còpia bona)
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: e.request.mode === 'navigate' }).then(m => m || (e.request.mode === 'navigate' ? caches.match('./index.html') : undefined))));
});
